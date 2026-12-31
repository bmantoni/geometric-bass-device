import unittest
from drift import timing


class Drift(unittest.TestCase):
    @staticmethod
    def render(step=0):
        data = [0.] * 64000
        for bar in range(32):
            for start, length in ((125,150), (600,360), (1850,110)):
                i = bar * 2000 + start + int(step*bar)
                data[i:i+length] = [.1]*length
        return data

    def test_constant_offset(self):
        data = [0.]*4 + self.render()
        result = timing(data, 1000, 120, 32)
        self.assertEqual(result["pulses"], 96)
        self.assertAlmostEqual(result["max_shift_ms"], 0)
        self.assertAlmostEqual(result["max_attack_ms"], 4)
        self.assertAlmostEqual(result["trend_ms_per_bar"], 0)

    def test_trend(self):
        result = timing(self.render(.09), 1000, 120, 32)
        self.assertGreater(result["trend_ms_per_bar"], .06)
        self.assertLess(result["trend_ms_per_bar"], .11)

    def test_accumulated_error(self):
        with self.assertRaisesRegex(ValueError, "shifts"):
            timing(self.render(.25), 1000, 120, 32)

    def test_missing_release(self):
        data = self.render()
        data[960:1200] = [.1]*240
        with self.assertRaisesRegex(ValueError, "release"):
            timing(data, 1000, 120, 32)

    def test_missing_note(self):
        data = self.render()
        data[125:275] = [0.]*150
        with self.assertRaisesRegex(ValueError, "pulses"):
            timing(data, 1000, 120, 32)
