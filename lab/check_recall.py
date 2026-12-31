"""Read the stored M1 example from a local Live 12.4 Set without opening Live."""
import argparse
import gzip
import json
from pathlib import Path
from urllib.parse import unquote
import xml.etree.ElementTree as ET


def stored_groove(path):
    with gzip.open(path, "rb") as source:
        root = ET.parse(source)
    found = []
    for blob in root.findall(".//MxDeviceMidiEffect//MxDBlob/Blob"):
        try:
            state = json.loads(bytes.fromhex(blob.text or "").rstrip(b"\0"))
        except (ValueError, UnicodeError):
            continue  # Other Max devices may store unrelated binary data.
        if isinstance(state, dict) and "Groove" in state:
            encoded, = state["Groove"]
            found.append(json.loads(unquote(encoded)))
    if len(found) != 1:
        raise ValueError(f"expected one M1 Groove, found {len(found)}")
    return found[0]


def check(path, note):
    expected = json.loads((Path(__file__).resolve().parents[1] / "model/example.json").read_text())
    next(g for g in expected["gestures"] if g["id"] == "b")["note"] = note
    if stored_groove(path) != expected:
        raise ValueError("saved groove differs from the expected edited example")


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("set_path", type=Path)
    cli.add_argument("note", type=int)
    args = cli.parse_args()
    check(args.set_path, args.note)
    print(f"PASS: complete saved example matches with slide note {args.note}")
