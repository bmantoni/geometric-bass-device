"""Four-channel GB Input Lab takes, sample-indexed measurements only."""
import argparse
from array import array
import math
from pathlib import Path
import struct
import sys
import wave


def read_take(path):
    blob = Path(path).read_bytes()
    if blob[:4] != b"RIFF" or blob[8:12] != b"WAVE":
        raise ValueError("expected RIFF WAVE")
    cursor = 12
    chunks = {}
    while cursor + 8 <= len(blob):
        key, length = struct.unpack_from("<4sI", blob, cursor)
        cursor += 8
        if cursor + length > len(blob):
            raise ValueError("incomplete recording")
        chunks[key] = blob[cursor:cursor+length]
        cursor += length + length % 2
    tag, channels, rate, _, block, bits = struct.unpack_from("<HHIIHH", chunks[b"fmt "])
    if (tag,channels,block,bits) != (3,4,16,32) or not rate:
        raise ValueError("expected 4-channel float32")
    data = array("f",chunks[b"data"])
    if sys.byteorder == "big":
        data.byteswap()
    if not data or len(data)%4 or not all(map(math.isfinite,data)):
        raise ValueError("invalid samples")
    return rate, [data[i::4] for i in range(4)]


def attacks(signal, threshold, quiet):
    last = -quiet-1
    starts = []
    for i,value in enumerate(signal):
        if abs(value) >= threshold:
            if i-last > quiet:
                starts.append(i)
            last = i
    return starts


def summarize(rate, channels, threshold):
    kick = attacks(channels[2],threshold,int(rate*.025))
    bass = attacks(channels[0],.01,int(rate*.025))
    return dict(rate=rate,frames=len(channels[0]),peaks=[max(map(abs,c)) for c in channels],
                kicks=kick,bass=bass,intervals=[b-a for a,b in zip(kick,kick[1:])])


def fixture(rate, bass):
    # At 120 BPM, eight beats. Timing pulses on L, gated 125 Hz on R.
    out = array("h",[0])*(8*rate)
    for i in range(8):
        start = i*(rate//2)+rate//10
        # Pulse heights identify the beat independently of recorder start.
        out[2*(start+(37 if bass else 0))] = (800+i*60)*(-1 if bass else 1)
        for j in range(rate//5):
            env = min(1,j/200,(rate//5-1-j)/200)
            phase = math.tau*125*j/rate+(math.pi/2 if bass else 0)
            out[2*(start+j)+1] = round(600*env*math.sin(phase))
    return out


def render(directory,rate):
    directory.mkdir(exist_ok=True,parents=True)
    for bass in (False,True):
        data = fixture(rate,bass)
        path = directory/("ref-{}-{}.wav".format("bass" if bass else "kick",rate))
        if sys.byteorder=="big":
            data.byteswap()
        with path.open("xb") as f, wave.open(f,"wb") as wav:
            wav.setparams((2,2,rate,0,"NONE","not compressed"))
            wav.writeframes(data.tobytes())


def phase(signal, start, rate):
    # Measure 16 whole periods well inside the gate, using the same time origin.
    first = start+round(rate*.032)
    count = round(rate*16/125)
    segment = signal[first:first+count]
    if len(segment)!=count or max(map(abs,segment))<.001:
        raise ValueError("missing reference sine")
    # A stopped transport can pad a partial tone with silence inside a full WAV.
    # Each complete cycle of the gated test tone should have the same energy.
    edges = [round(i*rate/125) for i in range(17)]
    energy = [sum(v*v for v in segment[a:b])/(b-a) for a,b in zip(edges,edges[1:])]
    if min(energy) < .95*max(energy):
        raise ValueError(f"incomplete or uneven reference sine at pulse {start}")
    a = sum(v*math.sin(math.tau*125*i/rate) for i,v in enumerate(segment))
    b = sum(v*math.cos(math.tau*125*i/rate) for i,v in enumerate(segment))
    return math.degrees(math.atan2(b,a))


def alignment(rate, channels):
    bass, bs, kick, ks = channels
    k = attacks(kick,.005,rate//20)
    b = attacks(bass,.005,rate//20)
    rows=[]
    for start in k:
        if start<rate//8 or start+rate//5>=len(kick):
            continue
        near = [j for j in b if abs(j-start)<rate//8]
        if len(near)!=1 or bass[near[0]]>=0 or kick[start]<=0:
            raise ValueError("missing or ambiguous pulse pair")
        angle=phase(bs,start,rate)-phase(ks,start,rate)
        rows.append((start,near[0]-start-37,(angle-90+180)%360-180))
    if len(rows)<2:
        raise ValueError("need at least two complete pulse pairs")
    return rows


def mixer_offsets(rate, channels):
    """Measure the summed fixture on Main L using pulse sign and beat amplitude."""
    pulses = [(i,v) for i,v in enumerate(channels[0]) if abs(v)>.005]
    rows=[]
    for (i,a),(j,b) in zip(pulses,pulses[1:]):
        if j-i>=rate//8:
            continue
        if a*b>=0 or abs(a+b)>1e-6:
            raise ValueError("ambiguous pulse pair or unmatched faders")
        lag=j-i if a>0 else i-j
        rows.append((i if a>0 else j,lag,lag-37))
    if len(rows)<2 or any(b[0]-a[0]!=rate//2 for a,b in zip(rows,rows[1:])):
        raise ValueError("expected consecutive 120 BPM pulse pairs")
    return rows


def null(first, second):
    # Match only on the shared reference channel, never on bass itself.
    rate, x = first
    other, y = second
    if rate!=other:
        raise ValueError("sample rates differ")
    def anchor(ch):
        indices=attacks(ch[2],.005,rate//20)
        if not indices:
            raise ValueError("no kick reference")
        return max(indices,key=lambda t:ch[2][t])
    a,b=anchor(x),anchor(y)
    left=min(a,b)
    right=min(len(x[0])-a,len(y[0])-b)
    if left+right<rate:
        raise ValueError("insufficient overlap")
    errors=[]
    for i in range(4):
        a1=x[i][a-left:a+right]
        b1=y[i][b-left:b+right]
        if max(map(abs,a1))<.001:
            raise ValueError("silent test channel")
        errors.append(max(abs(u-v) for u,v in zip(a1,b1)))
    if max(errors[2:])!=0:
        raise ValueError("reference windows differ")
    return left+right,errors[:2]


if __name__=="__main__":
    cli=argparse.ArgumentParser()
    cli.add_argument("action",choices=["render","summary","align","main","null"])
    cli.add_argument("path",type=Path)
    cli.add_argument("second",type=Path,nargs="?")
    cli.add_argument("--rate",type=int,default=48000,choices=[44100,48000,96000])
    cli.add_argument("--threshold",type=float,default=.3)
    args=cli.parse_args()
    if args.action=="render":
        render(args.path,args.rate)
    elif args.action=="summary":
        print(summarize(*read_take(args.path),args.threshold))
    elif args.action=="main":
        print("kick sample, bass lag, additional delay (samples)")
        for row in mixer_offsets(*read_take(args.path)):
            print(row)
    elif args.action=="align":
        print("kick sample, pulse residual (samples), sine residual (degrees)")
        for row in alignment(*read_take(args.path)):
            print(row)
    else:
        print("overlap frames and peak L/R differences",null(read_take(args.path),read_take(args.second)))
