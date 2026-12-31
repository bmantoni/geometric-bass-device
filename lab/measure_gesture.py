"""Inspect the M1 example and +1 edit in a constant-tempo raw lab capture."""
import argparse
from pathlib import Path

from check_groove import peak
from measure import read_left


def measure(path, bpm, start, bars):
    beat = 60 / bpm
    rate, data = read_left(path, max_seconds=start + bars*4*beat + .1)
    if len(data) < round((start + bars*4*beat)*rate):
        raise ValueError("capture is shorter than the requested bars")
    print("bar  pulse    early    late   pulse   rest peak")
    for bar in range(bars):
        at = start + 4 * bar * beat
        values = []
        for phase in (.40, 1.38, 1.75, 3.81):
            level, hz = peak(rate, data, at + beat*phase, 52, 78)
            if level < .001:
                raise ValueError(f"no note at bar {bar+1} phase {phase}")
            values.append(hz)
        rest = max(map(abs, data[round(rate*(at+2.2*beat)):round(rate*(at+2.8*beat))]))
        print(f"{bar+1:3}", "  ".join(f"{x:6.2f}" for x in values), f"{rest:10.6f}")


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("wav", type=Path)
    cli.add_argument("--bpm", type=float, required=True)
    cli.add_argument("--start", type=float, default=0)
    cli.add_argument("--bars", type=int, required=True)
    args = cli.parse_args()
    measure(args.wav, args.bpm, args.start, args.bars)
