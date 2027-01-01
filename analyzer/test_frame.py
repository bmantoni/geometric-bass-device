from unittest import TestCase
from verify_frame import find_matches


class FrameMatch(TestCase):
    def test_signed_repeated_samples(self):
        kick=[.5,0]*128+[.5]
        bass=[-.25,0]*128+[0]
        report=dict(live=True,history=[dict(rate=48000,length=128,first=.5,next=.5)],
                    bins=[-.25,0]*64+[0,.5]*64)
        self.assertIn(128,find_matches(48000,[bass,None,kick],report))
        report["bins"][0]=.25
        self.assertEqual(find_matches(48000,[bass,None,kick],report),[])

    def test_stale(self):
        with self.assertRaises(ValueError):
            find_matches(48000,[],dict(live=False))
