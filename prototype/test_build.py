import unittest
import json
from build import build, HERE, NOTES


class Prototype(unittest.TestCase):
    def test_native_graph(self):
        for mpe, trace in [(True, True), (False, True), (True, False)]:
            p = build(mpe, trace)["patcher"]
            self.assertEqual(p["is_mpe"], int(mpe))
            boxes = {b["box"]["id"]: b["box"] for b in p["boxes"]}
            self.assertEqual(len(boxes), len(p["boxes"]))
            for line in p["lines"]:
                a, i = line["patchline"]["source"]
                b, j = line["patchline"]["destination"]
                self.assertLess(i, boxes[a]["numoutlets"])
                self.assertLess(j, boxes[b]["numinlets"])
            bend = boxes["Bend"]["saved_attribute_attributes"]["valueof"]
            self.assertEqual(bend["parameter_unitstyle"], 1)
            self.assertEqual("udp" in boxes, trace)
            self.assertEqual("Witness" in boxes, trace and mpe)
            self.assertEqual(boxes["sync"]["text"], "plugsync~")
            self.assertEqual(boxes["on"]["text"], "145 $1 84" if mpe else "144 $1 84")
            self.assertEqual(boxes["off"]["text"], "129 $1 0" if mpe else "128 $1 0")
            self.assertEqual(boxes["center"]["text"], "225 0 64" if mpe else "224 0 64")

    def test_export(self):
        data = (HERE / "Geometric Bass.amxd").read_bytes()
        self.assertEqual(data[32:-1], (HERE / "Geometric Bass.maxpat").read_bytes())
        self.assertEqual(json.loads(data[32:-1]), build())
        self.assertNotIn(b"udpsend", data)

    def test_rest_and_boundaries(self):
        self.assertEqual(len(NOTES), 3)
        self.assertTrue(0 < NOTES[0][0] < NOTES[0][1] < 1)
        self.assertTrue(1 < NOTES[1][0] < NOTES[1][1] < 2)
        self.assertTrue(3.5 < NOTES[2][0] < NOTES[2][1] < 4)
