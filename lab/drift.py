"""Measure onset, release and return to root against the fixed four-beat plan."""
import argparse
import math
from pathlib import Path
from statistics import mean

from check_groove import peak
from measure import read_left


def timing(samples, rate, bpm, bars, start=0):
    beat = 60 / bpm
    first = round(start * rate)
    end = first + round(bars * 4 * beat * rate)
    if first < 0 or end > len(samples) or bars < 2:
        raise ValueError("need at least two complete bars at the specified offset")
    spans = []
    for i in range(first, end):
        if abs(samples[i]) <= .003:
            continue
        if not spans or i - spans[-1][1] > rate * .010:
            spans.append([i, i])
        spans[-1][1] = i
    if len(spans) != bars * 3:
        raise ValueError(f"expected {bars*3} pulses, measured {len(spans)}")
    attack, release = [], []
    for i, (lo, hi) in enumerate(spans):
        a, b = ((.25, .55), (1.20, 1.92), (3.70, 3.92))[i % 3]
        base = start + 4 * (i // 3) * beat
        attack.append(1000 * (lo/rate - base - a*beat))
        release.append(1000 * (hi/rate - base - b*beat))
    # Compare corresponding events. A constant audio path delay cancels.
    shifts = [attack[-3+j] - attack[j] for j in range(3)]
    # Also report the trend across all bars so a single outlier at either
    # endpoint cannot hide or exaggerate a persistent slope.
    bar_errors = [mean(attack[i:i+3]) for i in range(0, len(attack), 3)]
    offsets = [i - (bars-1)/2 for i in range(bars)]
    slope = sum(x*y for x, y in zip(offsets, bar_errors)) / sum(x*x for x in offsets)
    if max(map(abs, attack)) > 15 or max(map(abs, release)) > 25:
        raise ValueError("attack or release outside tolerance")
    if max(map(abs, shifts)) > 3:
        raise ValueError(f"first-to-last onset shifts {shifts} ms")
    return dict(pulses=len(spans), max_attack_ms=max(map(abs, attack)),
                max_release_ms=max(map(abs, release)), mean_shift_ms=mean(shifts),
                max_shift_ms=max(map(abs, shifts)), trend_ms_per_bar=slope)


def analyze(path, bpm, bars, root, start, bend):
    beat = 60 / bpm
    rate, samples = read_left(path, max_seconds=start + bars*4*beat + .1)
    print(timing(samples, rate, bpm, bars, start))
    target = 440 * 2 ** ((root-69)/12)
    pitches = []
    slides = []
    for bar in range(bars):
        for phase in (.40, 3.81):
            center = start + (4*bar + phase)*beat
            level, hz = peak(rate, samples, center, math.floor(target-6), math.ceil(target+6))
            if level < .001 or abs(hz - target) > .5:
                raise ValueError(f"bar {bar+1} phase {phase}: {hz} Hz at {level}")
            pitches.append(hz)
        center = start + (4*bar + 1.56)*beat
        expected = target * 2 ** (bend / 24)
        level, hz = peak(rate, samples, center, math.floor(expected-6), math.ceil(expected+6))
        if level < .001 or abs(hz - expected) > .5:
            raise ValueError(f"bar {bar+1} slide midpoint: {hz} Hz at {level}")
        slides.append(hz)
    print(f"Slide midpoints: {min(slides):.2f} to {max(slides):.2f} Hz")
    print(f"Root pulses: {min(pitches):.2f} to {max(pitches):.2f} Hz")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("wav", type=Path)
    parser.add_argument("--bpm", type=float, default=138)
    parser.add_argument("--bars", type=int, default=32)
    parser.add_argument("--bend", type=float, default=2)
    parser.add_argument("--root", type=int, default=36)
    parser.add_argument("--start", type=float, default=0)
    args = parser.parse_args()
    analyze(args.wav, args.bpm, args.bars, args.root, args.start, args.bend)
