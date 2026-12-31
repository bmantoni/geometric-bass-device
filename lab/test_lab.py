import math
import tempfile
import wave
from pathlib import Path

from measure import measure, read_left
import struct
import unittest

from build import HERE, device
from monitor import decode


class LabTests(unittest.TestCase):
    def test_export(self):
        source = (HERE / "GB Probe.maxpat").read_bytes()
        result = device(source)
        self.assertEqual(result[:12], b"ampf\x04\0\0\0mmmm")
        self.assertEqual(result[24:28], b"ptch")
        self.assertEqual(struct.unpack("<I", result[28:32])[0], len(result) - 32)
        self.assertEqual(result[32:], source + b"\0")
        self.assertEqual(result, (HERE / "GB Probe.amxd").read_bytes())

    def test_trace(self):
        for velocity in (80, 0):
            packet = b"/gb\0,ii\0" + struct.pack(">ii", 36, velocity)
            self.assertEqual(decode(packet), (36, velocity))

    def test_reject_other_messages(self):
        for packet in (b"", b"/gb\0,ff\0" + bytes(8),
                       b"/gb\0,ii\0" + struct.pack(">ii", 128, 1)):
            with self.assertRaises(ValueError):
                decode(packet)


class MeasurementTests(unittest.TestCase):
    def test_pcm(self):
        rate = 48000
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "note.wav"
            with wave.open(str(path), "wb") as file:
                file.setparams((2, 3, rate, 0, "NONE", ""))
                file.writeframes(bytes(6 * (rate // 4)))
                file.writeframes(b"".join(
                    int(2**22 * math.sin(2 * math.pi * 65.4 * i / rate))
                    .to_bytes(3, "little", signed=True) + bytes(3)
                    for i in range(rate)))
            onset, peak, hz, last = measure(*read_left(path))
            self.assertAlmostEqual(onset, 0.25, places=3)
            self.assertAlmostEqual(last, 1.25, places=3)
            self.assertAlmostEqual(peak, -6.02, places=2)
            self.assertAlmostEqual(hz, 65.4, places=1)

    def test_silence(self):
        with self.assertRaises(ValueError):
            measure(48000, [0] * 48000)
