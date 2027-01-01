import json
import tempfile
from pathlib import Path
import unittest

from build import build, sender, composer, boxes, BUS
from verify_analysis import compare, reference, envelopes


class ScopeTests(unittest.TestCase):
    def test_export_pair(self):
        with tempfile.TemporaryDirectory() as folder:
            build(Path(folder))
            for name, graph in [("GB Scope In",sender()), ("GB Scope",composer()),
                                ("GB Scope Lab",composer(True))]:
                file = Path(folder)/name
                data = file.with_suffix(".amxd").read_bytes()
                self.assertEqual(json.loads(data[32:-1]),graph)
                self.assertEqual(json.loads(file.with_suffix(".maxpat").read_text()),graph)
                self.assertEqual("udp" in boxes(graph["patcher"]), name.endswith("Lab"))

    def test_no_signal_or_midi_path_from_analysis(self):
        p = sender()["patcher"]
        self.assertEqual(p["latency"],0)
        edges = [line["patchline"] for line in p["lines"]]
        self.assertCountEqual([(e["source"],e["destination"]) for e in edges
                               if e["destination"][0]=="outputs"],
                              [(["inputs",i],["outputs",i]) for i in range(2)])
        self.assertEqual(boxes(p)["send"]["text"],"s "+BUS)
        p = composer()["patcher"]
        self.assertEqual(boxes(p)["linkBus"]["text"],"r "+BUS)
        destinations = [line["patchline"]["destination"][0] for line in p["lines"]
                        if line["patchline"]["source"][0]=="linkRx"]
        self.assertCountEqual(destinations,["linkDisplay","popup"])

    def test_verifier_rejects_bad_cell_or_trace(self):
        x = [.25,-.25]*4800+[.125]
        y = [-.25,.25]*4800+[.375]
        y[0]=.5
        row = dict(rate=48000,first=y[0],next=y[-1],seq=3,
                   length=9600,attack=0,scope=dict(bins=2048))
        report = dict(live=True,history=[row],detail=envelopes(x,y,2048),
                      bins=envelopes(x,y,64)[:256],analysis=reference(x[:-1],y[:-1],48000))
        for key in ("analysis","detail"):
            self.assertEqual(compare(48000,[x,None,y],report)["seq"],3)
            report[key][-1]+=1
            with self.assertRaises(ValueError):
                compare(48000,[x,None,y],report)
            report[key][-1]-=1

    def test_report_during_transfer_or_after_expiry(self):
        report = dict(live=True,history=[dict(seq=16)],bins=[0]*256)
        with self.assertRaisesRegex(ValueError,"request LinkReport"):
            compare(48000,[],report)
        report.update(live=False,history=[],analysis=None,detail=None)
        with self.assertRaisesRegex(ValueError,"no live capture"):
            compare(48000,[],report)
