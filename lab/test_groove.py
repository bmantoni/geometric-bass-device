import tempfile
import unittest
from pathlib import Path
from check_groove import trace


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
