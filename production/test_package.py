import json
from pathlib import Path
import tempfile
import unittest
from zipfile import ZipFile

from build import analyzer, composer, build
from scope.build import boxes


class Production(unittest.TestCase):
    def test_installable_archive(self):
        with tempfile.TemporaryDirectory() as dest:
            build(Path(dest))
            with ZipFile(Path(dest)/"GeoBass.zip") as z:
                self.assertEqual(len(z.namelist()),8)
                for filename in z.namelist():
                    if filename=="README.md":
                        continue
                    data=z.read(filename)
                    for token in [b"udpsend",b"sfrecord~",b"LinkReport",b"new File(",
                                  b"D:/dev/",b"gb_scope_",b"GB Scope Lab",b"Inspect"]:
                        self.assertNotIn(token,data)
                    if filename.endswith(".amxd"):
                        device=json.loads(data[32:-1])
                        self.assertEqual(device,composer() if "MIDI" in filename else analyzer())
                        panel=boxes(device["patcher"])
                        for b in panel.values():
                            script=b.get("text","")
                            if script.startswith("v8 "):
                                path=Path(filename).parent/script[3:]
                                self.assertIn(path.as_posix(),z.namelist())
    def test_routes_and_passthrough(self):
        p=analyzer()["patcher"]
        b=boxes(p)
        self.assertEqual(p["parameters"],{})
        self.assertEqual(p["latency"],0)
        for name in ("source","tap"):
            self.assertEqual(b[name]["maxclass"],"umenu")
            self.assertEqual(b[name]["parameter_enable"],0)
        edges=[x["patchline"] for x in p["lines"]]
        self.assertCountEqual([(e["source"],e["destination"]) for e in edges
                               if e["destination"][0]=="outputs"],
                              [(["inputs",i],["outputs",i]) for i in range(2)])
        self.assertEqual(composer()["patcher"]["is_mpe"],1)
        for graph in (p,composer()["patcher"]):
            lookup=boxes(graph)
            for e in graph["lines"]:
                src,i=e["patchline"]["source"]
                dst,j=e["patchline"]["destination"]
                self.assertLess(i,lookup[src]["numoutlets"])
                self.assertLess(j,lookup[dst]["numinlets"])
            self.assertTrue(set(graph["parameters"])-{"parameterbanks","inherited_shortname"} <= set(lookup))
