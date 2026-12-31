"""Check 120 BPM lab captures. Use a sustained init sound and no other tracks."""
import csv
import math
import sys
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


def audio(path):
    rate, samples = read_left(path)
    for t in (.20, .68, .78, .88):
        bass = peak(rate, samples, t, 56, 82)
        witness = peak(rate, samples, t, 220, 267)
        print(f"{t:.2f}s   {bass[1]:.2f} Hz ({bass[0]:.5f})   {witness[1]:.2f} Hz ({witness[0]:.5f})")
    print("Rest peak", max(map(abs, samples[rate*11//10:rate*14//10])))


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
    for name in sys.argv[1:]:
        path = Path(name)
        print(path.name)
        (report if path.suffix.lower() == ".csv" else audio)(path)
