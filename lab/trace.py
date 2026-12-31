"""Receive timestamped pre-midiout channel messages from a lab trace build."""
import socket
import struct
import sys
import time

with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as sock:
    sock.bind(("127.0.0.1", 17402))
    start = time.monotonic()
    with open(sys.argv[1], "x") as f:
        print("seconds,status,data1,data2", file=f)
        while (remain := float(sys.argv[2]) - (time.monotonic() - start)) > 0:
            sock.settimeout(remain)
            try:
                packet = sock.recv(1024)
            except socket.timeout:
                break
            if packet.startswith(b"/gb3\0\0\0\0,iii\0\0\0\0") and len(packet) == 28:
                print(f"{time.monotonic()-start:.6f}", *struct.unpack(">iii", packet[16:]), sep=",", file=f)
