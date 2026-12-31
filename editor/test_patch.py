import json
import unittest
from build import HERE, graph, scripts


class RadialPatch(unittest.TestCase):
    def test_exports(self):
        for filename, source in scripts().items():
            self.assertEqual((HERE/filename).read_text(encoding="utf-8"), source)
        payload = (HERE/"GB Radial.amxd").read_bytes()[32:-1]
        self.assertEqual(payload, (HERE/"GB Radial.maxpat").read_bytes())
        self.assertEqual(json.loads(payload), graph())
        self.assertNotIn(b"udpsend", payload)

    def test_transport_and_ui(self):
        for trace in (False, True):
            p = graph(trace)["patcher"]
            boxes = {b["box"]["id"]: b["box"] for b in p["boxes"]}
            self.assertEqual(p["is_mpe"], 1)
            self.assertEqual("udp" in boxes, trace)
            self.assertEqual(boxes["dial"]["filename"], "gb_radial_ui.js")
            edges = []
            for line in p["lines"]:
                a, i = line["patchline"]["source"]
                b, j = line["patchline"]["destination"]
                self.assertLess(i, boxes[a]["numoutlets"])
                self.assertLess(j, boxes[b]["numinlets"])
                edges.append((a, b))
            self.assertEqual([b for a,b in edges if a=="dial"], ["editor"])
            for pair in [("sync","pos"), ("sync","limit"), ("limit","phase"),
                         ("phase","dial"), ("status","dial"), ("editor","dial"),
                         ("editor","state"), ("restore","editor"), ("editor","publish"),
                         ("lookup","row"), ("release","center"), ("stream","out")]:
                self.assertIn(pair, edges)
