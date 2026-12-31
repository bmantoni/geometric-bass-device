"""Monitor the GB Probe note tap on loopback. No Live API or MCP required."""
import argparse
import socket
import struct
import time
from datetime import datetime, timezone

HEADER = b"/gb\0,ii\0"


def decode(packet):
    if len(packet) != 16 or not packet.startswith(HEADER):
        raise ValueError("expected OSC /gb with two integers")
    pitch, velocity = struct.unpack(">ii", packet[8:])
    if not (0 <= pitch <= 127 and 0 <= velocity <= 127):
        raise ValueError("invalid MIDI data")
    return pitch, velocity


def listen(seconds):
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as sock:
        sock.bind(("127.0.0.1", 17401))
        print("utc,elapsed_ms,pitch,velocity", flush=True)
        start = time.monotonic()
        while (remaining := seconds - (time.monotonic() - start)) > 0:
            sock.settimeout(remaining)
            try:
                packet = sock.recv(65535)
            except socket.timeout:
                break
            elapsed = (time.monotonic() - start) * 1000
            stamp = datetime.now(timezone.utc).isoformat(timespec="milliseconds")
            try:
                pitch, velocity = decode(packet)
            except ValueError:
                continue
            print(f"{stamp},{elapsed:.3f},{pitch},{velocity}", flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--seconds", type=float, default=15)
    listen(parser.parse_args().seconds)
