// History stays inside this device. Only extrema and metadata leave it.
inlets=1;
outlets=4;
var ring=null, cursor=-1, previousTime=0, total=0, lastKick=-1, quiet=0;
var seq=0, latestPeak=0, rate=0, parentId=0, deviceId=0;
var epoch="e"+Date.now();

function initialize() {
    ring=null;
    deviceId=Number(new LiveAPI(null,"this_device").id);
    parentId=Number(new LiveAPI(null,"this_device canonical_parent").id);
    if (!deviceId) return;
    const name="gb_ring_"+deviceId+"_"+epoch;
    outlet(3,0);
    outlet(2,["name",name]);
    outlet(3,["set",name]);
    ring=new Buffer(name);
    outlet(3,1);
    cursor=-1;
    outlet(1,["set","Waiting for kick  /  "+parentId+"."+deviceId]);
}

function samples(channel,start,count) {
    const n=ring.framecount();
    const offset=(start%n+n)%n;
    const size=Math.min(n-offset,count);
    const result=[].concat(ring.peek(channel,offset,size));
    if (count>size) return result.concat(ring.peek(channel,0,count-size));
    return result;
}

function extrema(values,bins=64) {
    const result=[];
    for (let i=0;i<bins;i++) {
        const end=Math.floor((i+1)*values.length/bins);
        let lo=Infinity,hi=-Infinity;
        for (let j=Math.floor(i*values.length/bins);j<end;j++) {
            lo=Math.min(lo,values[j]); hi=Math.max(hi,values[j]);
        }
        result.push(lo,hi);
    }
    return result;
}

function transmit(start,end) {
    const length=end-start;
    if (length<rate*.18 || length>rate*1.8) return;
    const parent=Number(new LiveAPI(null,"this_device canonical_parent").id);
    if (parent!==parentId || !parent) { parentId=parent; return; }
    const bass=samples(1,start,length+1);
    const kick=samples(2,start,length+1);
    const attack=bass.findIndex(v=>Math.abs(v)>.01);
    const data=extrema(bass).concat(extrema(kick));
    outlet(0,["gbframe",parentId,deviceId,epoch,++seq,rate,start,length,attack,
              "t"+Date.now(),kick[0],kick[length],...data]);
    if (typeof publishScope==="function") publishScope(bass,kick,length);
    outlet(1,["set","Beat "+seq+"   /   "+length+" samples   /   unverified"]);
}

function dsprate(hz) {
    const next=Number.isFinite(hz) && hz>0 ? Math.round(hz) : 0;
    if (rate===next) return;
    rate=next;
    cursor=-1;
    lastKick=-1;
    quiet=0;
    latestPeak=0;
}

// The adaptive gate finds a candidate. Use the same local peak rule for
// the first hit and later hits, including across a ring wrap. The read
// position trails the writer by 2048 samples so the lookahead is available.
function onset(candidate) {
    const pre=Math.round(rate*.001);
    const post=Math.min(1024,Math.round(rate*.002));
    const x=samples(2,candidate-pre,pre+post+1);
    let peak=0;
    for (const v of x) peak=Math.max(peak,Math.abs(v));
    const i=x.findIndex(v=>Math.abs(v)>=Math.max(.015,peak*.5));
    return i<0 ? candidate : candidate-pre+i;
}

function position(fraction,ppq,playing) {
    if (playing===0) { cursor=-1; lastKick=-1; return; }
    if (!ring) return;
    const n=ring.framecount();
    if (!n || !rate) return;
    const sr=rate;
    const now=Date.now(), end=Math.floor(n*fraction)%n;
    const count=(end-cursor+n)%n;
    if (cursor<0 || now-previousTime>500 || count>sr*.5) {
        cursor=end; total=end; lastKick=-1; quiet=0; latestPeak=0;
        previousTime=now;
        return;
    }
    previousTime=now;
    if (!count) return;
    // Leave a vector behind the writer. Absolute indices map back modulo n.
    const start=total-2048;
    const part=samples(2,start,count);
    const threshold=Math.max(.015,latestPeak*.45);
    let peak=0;
    for (let i=0;i<count;i++) {
        const amplitude=Math.abs(part[i]);
        peak=Math.max(peak,amplitude);
        if (amplitude<threshold) { quiet++; continue; }
        const here=start+i;
        if (quiet>=rate*.035 && (lastKick<0 || here-lastKick>=rate*.18)) {
            const anchor=onset(here);
            if (lastKick>=0) transmit(lastKick,anchor);
            if (typeof tagScope==="function") tagScope(ppq,total+count-anchor);
            lastKick=anchor;
        }
        quiet=0;
    }
    latestPeak=Math.max(peak,latestPeak*.98);
    total+=count;
    cursor=end;
}
