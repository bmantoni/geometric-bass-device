from unittest import TestCase
from verify_frame import find_matches


class FrameMatch(TestCase):
    def test_signed_repeated_samples(self):
        kick=[.5,0]*128+[.5]
        bass=[-.25,0]*128+[0]
        report=dict(live=True,history=[dict(rate=48000,length=128,attack=0,first=.5,next=.5)],
                    bins=[-.25,0]*64+[0,.5]*64)
        self.assertIn(128,find_matches(48000,[bass,None,kick],report))
        report["history"][0]["attack"]=1
        self.assertEqual(find_matches(48000,[bass,None,kick],report),[])
        report["history"][0]["attack"]=0
        report["bins"][0]=.25
        self.assertEqual(find_matches(48000,[bass,None,kick],report),[])

    def test_silent_bass(self):
        kick=[.5]+[0]*127+[.5]
        row=dict(rate=48000,length=128,attack=-1,first=.5,next=.5)
        report=dict(live=True,history=[row],bins=[0]*128+[0,.5]+[0]*124+[0,.5])
        channels=[[0]*129,None,kick]
        self.assertEqual(find_matches(48000,channels,report),[0])
        row["attack"]=0
        self.assertEqual(find_matches(48000,channels,report),[])

    def test_stale(self):
        with self.assertRaises(ValueError):
            find_matches(48000,[],dict(live=False))
