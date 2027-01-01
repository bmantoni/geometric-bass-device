import json
import unittest
from build import HERE,graph
from measure import fixture,alignment,null,attacks


def take(rate):
    bass,kick=(fixture(rate,b) for b in (True,False))
    return rate,[[v/32768 for v in data[i::2]] for data in (bass,kick) for i in (0,1)]


class InputTests(unittest.TestCase):
    def test_only_main_pair_passes(self):
        g=graph()
        raw=(HERE/"GB Input Lab.amxd").read_bytes()
        self.assertEqual(raw[8:12],b"aaaa")
        self.assertEqual(json.loads(raw[32:-1]),g)
        self.assertEqual(json.loads((HERE/"GB Input Lab.maxpat").read_bytes()),g)
        lines=[item["patchline"] for item in g["patcher"]["lines"]]
        for dest,count in [("outputs",2),("disk",4)]:
            incoming=[(line["source"],line["destination"][1]) for line in lines
                      if line["destination"][0]==dest and line["source"][0]=="inputs"]
            self.assertEqual(incoming,[(["inputs",i],i) for i in range(count)])
        self.assertTrue(all(line["source"][0]=="inputs" for line in lines
                            if line["destination"][0]=="outputs"))

    def test_known_offsets_and_phase(self):
        for rate in (44100,48000,96000):
            rows=alignment(*take(rate))
            self.assertGreaterEqual(len(rows),6)
            for _,error,angle in rows:
                self.assertEqual(error,0)
                self.assertLess(abs(angle),.01)

    def test_one_sample_shift(self):
        rate,x=take(48000)
        for i in (0,1):
            x[i]=[0]+x[i][:-1]
        for _,error,angle in alignment(rate,x):
            self.assertEqual(error,1)
            self.assertAlmostEqual(angle,-360*125/rate,places=3)

    def test_null_detects_leakage(self):
        rate,x=take(48000)
        y=[channel[100:] for channel in x]
        self.assertEqual(null((rate,x),(rate,y))[1],[0,0])
        y[0]=[b+k*.1 for b,k in zip(y[0],y[2])]
        self.assertGreater(null((rate,x),(rate,y))[1][0],0)

    def test_missing_kick(self):
        rate,x=take(48000)
        x[2]=[0]*len(x[2])
        self.assertEqual(attacks(x[2],.005,1200),[])
        with self.assertRaises(ValueError):
            alignment(rate,x)

    def test_transport_stop_inside_tone(self):
        rate,x=take(44100)
        start=rate//2+rate//10
        end=start+round(.151*rate)
        for channel in (1,3):
            x[channel][end:]=[0]*(len(x[channel])-end)
        with self.assertRaisesRegex(ValueError,"incomplete or uneven"):
            alignment(rate,x)
