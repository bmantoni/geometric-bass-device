import json
import unittest
from latency import control, HERE
from measure import alignment
from test_measure import take


class LatencyTests(unittest.TestCase):
    def test_same_path_except_label_and_declared_latency(self):
        a,b = control(False),control(True)
        for patch,name,latency in [(a,"GB Plain 128",0),(b,"GB Reported 128",128)]:
            data=(HERE/(name+".amxd")).read_bytes()
            self.assertEqual(data[8:12],b"aaaa")
            self.assertEqual(json.loads(data[32:-1]),patch)
            self.assertEqual(json.loads((HERE/(name+".maxpat")).read_text()),patch)
            p=patch["patcher"]
            self.assertEqual(p.pop("latency"),latency)
            boxes={item["box"]["id"]:item["box"] for item in p["boxes"]}
            # The patcher sizes the comment box to its text.
            boxes["label"].pop("text")
            boxes["label"].pop("patching_rect")
            for ch in range(2):
                self.assertEqual(boxes["delay"+str(ch)]["text"],"delay~ 512 128")
        self.assertEqual(a,b)

    def test_bass_delay_phase_sign(self):
        rate,x=take(48000)
        for i in (0,1):
            x[i]=[0]*128+x[i][:-128]
        for _,error,angle in alignment(rate,x):
            self.assertEqual(error,128)
            self.assertAlmostEqual(angle,-120,places=3)
