import json
import unittest
from build import HERE, bundle, graph


class MaxGraph(unittest.TestCase):
    def test_current_bundle_and_export(self):
        self.assertEqual((HERE / "gb_m1.js").read_text(encoding="utf8"), bundle())
        payload = (HERE / "GB Gestures.amxd").read_bytes()[32:-1]
        self.assertEqual(payload, (HERE / "GB Gestures.maxpat").read_bytes())
        self.assertEqual(json.loads(payload), graph())
        self.assertNotIn(b"udpsend", payload)

    def test_connected(self):
        for trace in (False, True):
            p = graph(trace)["patcher"]
            boxes = {item["box"]["id"]:item["box"] for item in p["boxes"]}
            self.assertEqual(len(boxes), len(p["boxes"]))
            self.assertEqual(p["is_mpe"], 1)
            state = boxes["state"]
            self.assertEqual(state["saved_object_attributes"]["parameter_enable"], 1)
            self.assertEqual(state["saved_attribute_attributes"]["valueof"]["parameter_type"], 3)
            self.assertEqual(state["text"], "pattr gbstate")
            self.assertEqual("udp" in boxes, trace)
            edges = []
            for line in p["lines"]:
                a, i = line["patchline"]["source"]
                b, j = line["patchline"]["destination"]
                self.assertLess(i, boxes[a]["numoutlets"])
                self.assertLess(j, boxes[b]["numinlets"])
                edges.append((a, b))
            for pair in [("sync","pos"), ("address","distinct"), ("distinct","lookup"),
                         ("lookup","row"), ("row","rowOrder"), ("rowOrder","transition"),
                         ("release","off"), ("release","center"), ("stream","out")]:
                self.assertIn(pair, edges)
            self.assertNotIn(("sync","editor"), edges)
