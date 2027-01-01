"""Compare a LinkReport against a simultaneous GB Scope In four-channel WAV."""
import argparse
import json
import math
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]/"analyzer"))
from verify_frame import find_matches, read_take


def band(samples, rate, low, high):
    # Direct-form I reference, independent of the sender's state update.
    width = math.tan(math.pi*(high-low)/rate)
    center = math.cos(math.pi*(low+high)/rate)/math.cos(math.pi*(high-low)/rate)

    def filter_once(xs):
        out = []
        x1 = x2 = y1 = y2 = 0.
        for x in xs:
            y = (width*(x-x2)+2*center*y1-(1-width)*y2)/(1+width)
            out.append(y)
            x1, x2, y1, y2 = x, x1, y, y1
        return out

    padded = samples+[0.]*math.ceil(.12*rate)
    return filter_once(reversed(filter_once(padded)))[::-1][:len(samples)]


def score(x, y):
    # Derive interference from summed energy instead of the cross product.
    a = math.fsum(v*v for v in x)
    b = math.fsum(v*v for v in y)
    if min(a,b) < len(x)*1e-6:
        return [2,2]
    delta = math.fsum((i+j)**2 for i,j in zip(x,y))-a-b
    return [delta/(2*math.sqrt(a*b)), delta/(a+b)]


def reference(bass, kick, rate):
    result = []
    n = len(bass)
    for low,high,ms in [(0,0,20),(20,60,80),(60,120,48),(120,250,24)]:
        x,y = [band(z,rate,low,high) if low else z for z in (bass,kick)]
        result.extend(score(x,y))
        for i in range(60):
            center = (i+.5)*n/60
            radius = ms*rate/2000
            start = max(0,math.floor(center-radius+.5))
            end = min(n,math.floor(center+radius+.5))
            result.append(score(x[start:end],y[start:end])[1])
    return result


def envelopes(bass,kick,bins):
    result = []
    n = len(bass)
    for data in (bass,kick,[x+y for x,y in zip(bass,kick)]):
        for i in range(bins):
            block = data[i*n//bins:(i+1)*n//bins]
            result.extend((min(block),max(block)))
    return result


def compare(rate,channels,report):
    if not report.get("live") or not report.get("history"):
        raise ValueError("no live capture")
    row = report["history"][-1]
    bins = row.get("scope",{}).get("bins")
    detail = report.get("detail") or []
    if (not isinstance(bins,int) or not 128<=bins<=2048 or bins%128
            or len(detail)!=6*bins or len(report.get("analysis") or [])!=248):
        raise ValueError("incomplete scope frame, request LinkReport again during capture")
    for offset in find_matches(rate,channels,report):
        end = offset+row["length"]+1
        x,y = [list(channels[i][offset:end]) for i in (0,2)]
        expected = envelopes(x,y,bins)
        wave_error = max(abs(a-b) for a,b in zip(expected,detail))
        if wave_error > 1e-6:
            continue
        metrics = reference(x[:-1],y[:-1],rate)
        error = max(abs(a-b) for a,b in zip(metrics,report["analysis"]))
        if error <= 1e-5:
            return dict(seq=row["seq"],offset=offset,extrema=len(detail),
                        max_wave_error=wave_error,max_analysis_error=error,
                        metrics=[metrics[i:i+2] for i in range(0,248,62)])
    raise ValueError("no matching detailed frame and analysis")


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("take",type=Path)
    parser.add_argument("report",type=Path)
    args=parser.parse_args()
    print(compare(*read_take(args.take),json.loads(args.report.read_text())))
