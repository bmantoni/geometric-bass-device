import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
from check_groove import audio, trace, verify, check_rhythm


class Lifecycle(unittest.TestCase):
    def check(self, *events):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "trace.csv"
            path.write_text("seconds,status,data1,data2\n" + "".join(
                f"{i},{s},{a},{b}\n" for i, (s, a, b) in enumerate(events)))
            return trace(path)

    def test_independent_notes(self):
        self.assertEqual(self.check((146,58,72), (145,36,84), (225,43,64),
                                    (129,36,0), (130,58,0), (225,0,64)), [[43]])

    def test_missing_center(self):
        with self.assertRaises(ValueError):
            self.check((145,36,84), (225,43,64), (129,36,0))

    def test_stuck_reference(self):
        with self.assertRaises(ValueError):
            self.check((146,58,72), (145,36,84), (129,36,0), (225,0,64))

    def test_wrong_channel(self):
        with self.assertRaises(ValueError):
            self.check((145,36,84), (226,43,64), (129,36,0))

class CaptureAlignment(unittest.TestCase):
    @patch("builtins.print")
    @patch("check_groove.peak", return_value=(.03, 65.4))
    @patch("check_groove.read_left", return_value=(48000, [0.] * (48000 * 5)))
    def test_skip_preroll(self, read, peak, output):
        audio(Path("take.wav"), start=1.344, bars=2)
        centers = [round(call.args[2], 3) for call in peak.call_args_list[::2]]
        self.assertEqual(centers, [1.544, 2.024, 2.124, 2.224,
                                   3.544, 4.024, 4.124, 4.224])


class PitchIsolation(unittest.TestCase):
    def test_wide(self):
        points = [((.03, hz), (.027, 233.1)) for hz in (65.4, 67.1, 69.3, 71.6)]
        verify(points, "wide")
        points[-1] = ((.03, 71.6), (.027, 233.95))
        with self.assertRaisesRegex(ValueError, "reference"):
            verify(points, "wide")

    def test_fine(self):
        points = [((.03, hz), (0, 0)) for hz in (65.4, 65.6, 65.9, 66.15)]
        verify(points, "fine")
        with self.assertRaisesRegex(ValueError, "bass"):
            verify([points[0]] * 4, "fine")

    def test_missing_reference(self):
        with self.assertRaisesRegex(ValueError, "reference"):
            verify([((.03, 65.4), (0, 233.1))] * 4, "wide")


class Rhythm(unittest.TestCase):
    @patch("check_groove.peak", return_value=(.03, 65.4))
    def test_three_attacks(self, peak):
        bar = [0.] * 2000
        for i in (125, 600, 1850):
            bar[i:i+100] = [.02] * 100
        self.assertEqual(check_rhythm(1000, bar, 0)[0], [.125, .6, 1.85])
        peak.return_value = (.03, 73.4)
        with self.assertRaisesRegex(ValueError, "root"):
            check_rhythm(1000, bar, 0)
        bar[1100] = .02
        with self.assertRaisesRegex(ValueError, "starts"):
            check_rhythm(1000, bar, 0)
