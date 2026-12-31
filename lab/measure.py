"""Measure a single sustained bass note in a short PCM or float WAV."""
import argparse
import math
import struct
from pathlib import Path


def read_left(path, max_seconds=10):
    with path.open("rb") as wav:
        header = wav.read(12)
        if header[:4] != b"RIFF" or header[8:] != b"WAVE":
            raise ValueError("expected RIFF WAV")
        while chunk := wav.read(8):
            name, size = struct.unpack("<4sI", chunk)
            if name == b"fmt ":
                fmt = wav.read(size)
                kind, channels, rate, _, stride, bits = struct.unpack_from("<HHIIHH", fmt)
                if kind == 65534:
                    kind = struct.unpack_from("<H", fmt, 24)[0]
            elif name == b"data":
                data = wav.read(min(size, math.ceil(max_seconds * rate) * stride))
                break
            else:
                wav.seek(size, 1)
            wav.seek(size % 2, 1)
        else:
            raise ValueError("missing audio data")
    if kind == 3 and bits == 32:
        return rate, [v[0] for v in struct.iter_unpack(f"<{channels}f", data)]
    if kind != 1 or bits not in (16, 24, 32):
        raise ValueError("expected PCM16/24/32 or float32")
    scale = 2 ** (bits - 1)
    return rate, [int.from_bytes(data[i:i + bits // 8], "little", signed=True) / scale
                  for i in range(0, len(data), stride)]


def measure(rate, samples):
    peak = max(map(abs, samples), default=0)
    if peak < 0.0001:
        raise ValueError("no usable signal")
    onset = next(i for i, x in enumerate(samples) if abs(x) > peak * 0.1)
    # Find the strongest frequency in the lab range on a steady half second.
    start = onset + rate // 5
    segment = samples[start:start + rate // 2:8]
    if len(segment) < rate // 16:
        raise ValueError("short capture")
    window = [x * math.sin(math.pi * i / len(segment)) ** 2
              for i, x in enumerate(segment)]
    if max(map(abs, window)) < peak * 0.01:
        raise ValueError("no sustain")

    def power(hz):
        coefficient = 2 * math.cos(2 * math.pi * hz * 8 / rate)
        a = b = 0
        for x in window:
            a, b = x + coefficient * a - b, a
        return a * a + b * b - coefficient * a * b

    frequency = max((i / 10 for i in range(450, 1151)), key=power)
    last = next(i for i in range(len(samples) - 1, -1, -1)
                if abs(samples[i]) > peak * 0.1)
    return onset / rate, 20 * math.log10(peak), frequency, last / rate


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("wav", type=Path)
    rate, samples = read_left(parser.parse_args().wav)
    onset, level, hz, last = measure(rate, samples)
    print(f"Last 10% crossing {last:.4f} s")
    if len(samples) > 2 * rate:
        print(f"Absolute peak after 2 s: {max(map(abs, samples[2 * rate:])):.8f}")
    print(f"{rate} Hz, onset {onset:.4f} s, peak {level:.2f} dBFS, band peak {hz:.1f} Hz")
