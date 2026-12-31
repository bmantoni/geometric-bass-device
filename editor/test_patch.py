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
            for view, peer in [("dial","popup"), ("popup","dial")]:
                outputs = [(e["patchline"]["source"][1], e["patchline"]["destination"][0])
                           for e in p["lines"] if e["patchline"]["source"][0] == view]
                self.assertCountEqual(outputs, [(0,"editor"), (1,peer)])
            self.assertNotIn(("publish","idle"), edges)
            self.assertIn(("cut","idle"),edges)
            self.assertEqual(boxes["held"]["text"],"i -1")
            self.assertEqual(boxes["active"]["text"],"sel -1")
            self.assertEqual(boxes["clear"]["text"],"-1")
            panel = boxes["popup"]["patcher"]
            self.assertEqual(panel["rect"][2:], [900,700])
            self.assertEqual(sum(b["box"]["maxclass"]=="v8ui" for b in panel["boxes"]),1)
            for pair in [("sync","pos"), ("sync","limit"), ("limit","phase"),
                         ("editor","popup"), ("popup","editor"), ("phase","popup"),
                         ("status","popup"), ("openPanel","popup"), ("phase","dial"), ("status","dial"), ("editor","dial"),
                         ("editor","state"), ("restore","editor"), ("editor","publish"),
                         ("lookup","row"), ("release","center"), ("stream","out")]:
                self.assertIn(pair, edges)
