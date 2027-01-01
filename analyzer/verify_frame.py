"""Compare a LinkReport snapshot with the simultaneous four-channel take."""
import argparse
import json
from pathlib import Path
from measure import read_take


def envelope(samples):
    n=len(samples)
    result=[]
    for i in range(64):
        section=samples[i*n//64:(i+1)*n//64]
        result.extend((min(section),max(section)))
    return result


def find_matches(rate, channels, report):
    if not report["live"] or not report["history"] or len(report.get("bins",[]))!=256:
        raise ValueError("missing live waveform")
    row=report["history"][-1]
    if rate!=row["rate"]:
        raise ValueError("sample rate mismatch")
    size=row["length"]+1
    if not 64<=size<=rate*2:
        raise ValueError("invalid interval")
    bass,kick=channels[0],channels[2]
    matches=[]
    # Use exact float samples at both endpoints and compare every signed bin.
    # Repeated identical beats may match at more than one position.
    for i in range(len(kick)-size+1):
        if kick[i]!=row["first"] or kick[i+size-1]!=row["next"]:
            continue
        window=bass[i:i+size]
        attack=next((j for j,v in enumerate(window) if abs(v)>.01),-1)
        if attack!=row["attack"]:
            continue
        if envelope(window)+envelope(kick[i:i+size])==report["bins"]:
            matches.append(i)
    return matches


if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("take",type=Path)
    parser.add_argument("report",type=Path)
    args=parser.parse_args()
    matches=find_matches(*read_take(args.take),json.loads(args.report.read_text()))
    if not matches:
        raise SystemExit("no matching frame")
    print("Matching sample offsets:",matches)
