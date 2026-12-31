"""Check 120 BPM lab captures. Use a sustained init sound and no other tracks."""
import csv
import math
import argparse
from pathlib import Path
from measure import read_left


def peak(rate, samples, center, low, high):
    # Hann-windowed frequency search over the middle 120 ms of a local note.
    radius = round(.060 * rate)
    start = round(center * rate) - radius
    data = samples[start:start+2*radius:4]
    if len(data) < radius // 2:
        raise ValueError("incomplete window")
    weights = [v * math.sin(math.pi*i/len(data))**2 for i,v in enumerate(data)]

    def strength(freq):
        coeff = 2 * math.cos(2*math.pi * freq * 4 / rate)
        a = b = 0
        for v in weights:
            a, b = v + coeff*a - b, a
        return 4 * math.sqrt(max(0, a*a + b*b - coeff*a*b)) / len(data)

    return max((strength(i/20), i/20) for i in range(low*20, high*20+1))


def audio(path, start=0, bars=1):
    rate, samples = read_left(path)
    for bar in range(bars):
        origin = start + 2 * bar
        print(f"Bar {bar+1} at {origin:.4f}s, bass and reference band (amplitude)")
        for t in (.20, .68, .78, .88):
            bass = peak(rate, samples, origin+t, 56, 82)
            witness = peak(rate, samples, origin+t, 220, 253)
            print(f"{t:.2f}s   {bass[1]:.2f} Hz ({bass[0]:.5f})   {witness[1]:.2f} Hz ({witness[0]:.5f})")
        rest = samples[round(rate*(origin+1.1)):round(rate*(origin+1.4))]
        if len(rest) < round(.30*rate)-1:
            raise ValueError("incomplete rest")
        print("Rest peak", max(map(abs, rest)))


def trace(path):
    active = set()
    curves = []
    count = 0
    centered = True
    with path.open() as f:
        for row in csv.DictReader(f):
            status, pitch, value = (int(row[k]) for k in ("status", "data1", "data2"))
            channel = (status & 15) + 1
            key = channel, pitch
            if status == 225:
                bend = pitch + 128*value - 8192
                centered = bend == 0
                if bend:
                    if not any(c == 2 for c, _ in active):
                        raise ValueError("bend without note")
                    curves[-1].append(bend)
            elif status in (145, 146):
                if key in active or not centered:
                    raise ValueError("duplicate note or stale bend")
                active.add(key)
                if channel == 2:
                    curves.append([])
                    count += 1
            elif status in (129, 130):
                if key not in active:
                    raise ValueError("release without attack")
                active.remove(key)
            else:
                raise ValueError(row)
    if active or not centered or not count:
        raise ValueError("missing notes or incomplete cleanup")
    return curves


def report(path):
    curves = trace(path)
    print(len(curves), "bass notes, bend counts and signed extrema in semitones")
    print([(len(c), round(max(c, key=abs)*48/8192, 3) if c else 0) for c in curves])


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--start", type=float, default=0, help="Arrangement start in raw WAV seconds")
    parser.add_argument("--bars", type=int, default=1)
    parser.add_argument("files", type=Path, nargs="+")
    args = parser.parse_args()
    if args.start < 0 or args.bars < 1:
        parser.error("expected nonnegative offset and at least one bar")
    for path in args.files:
        print(path.name)
        if path.suffix.lower() == ".csv":
            report(path)
        else:
            audio(path, args.start, args.bars)
