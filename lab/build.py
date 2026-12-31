"""Build an unfrozen Max MIDI Effect from the editable lab patch."""
import json
import struct
from pathlib import Path

HERE = Path(__file__).parent


def device(source):
    json.loads(source)["patcher"]
    payload = source + b"\0"
    return b"ampf\x04\0\0\0mmmmmeta\x04\0\0\0\0\0\0\0ptch" + struct.pack("<I", len(payload)) + payload


if __name__ == "__main__":
    patch = HERE / "GB Probe.maxpat"
    patch.with_suffix(".amxd").write_bytes(device(patch.read_bytes()))
