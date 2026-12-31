// All geometry uses a 460 x 160 design space. Beat zero points north.
const clamp = (x,lo,hi) => Math.max(lo,Math.min(hi,x));
const endOf = g => g.startBeat + g.durationBeats;
const tick = 1/Groove.PPQ;
function polar(b,r) {
    const a = b*Math.PI/2;
    return [80+r*Math.sin(a),80-r*Math.cos(a)];
}
function beatAt(x,y) {
    return (4+Math.atan2(x-80,80-y)*2/Math.PI)%4;
}
function radius(st) { return 54+14*Math.asinh(st)/Math.asinh(48); }
function unwrap(b,ref) { return b+4*Math.round((ref-b)/4); }

function insertAt(song,beat,step) {
    const next = song.gestures.find(g => g.startBeat > beat);
    const prev = song.gestures.filter(g => g.startBeat <= beat).pop();
    const lo = prev ? endOf(prev) : 0, hi = next ? next.startBeat : 4;
    if (beat < lo || hi-lo < tick) return null;
    const startBeat = clamp(Groove.snap(beat,step),lo,hi-tick);
    let n = 1;
    while (song.gestures.some(g => g.id === "g"+n)) n++;
    const id = "g"+n;
    return {id,song:Groove.add(song,{id,startBeat,durationBeats:Math.min(.25,hi-startBeat),
        note:36,velocity:96,pitch:[{t:0,semitones:0},{t:1,semitones:0}]})};
}

function edit(song,id,key,v,k,step=0) {
    const gs = song.gestures, i = gs.findIndex(g => g.id === id), g = gs[i];
    const lo = i ? endOf(gs[i-1]) : 0, hi = gs[i+1] ? gs[i+1].startBeat : 4;
    const patch = {};
    const snapped = Groove.snap(v,step);
    if (key==="start") {
        patch.startBeat = clamp(snapped,lo,endOf(g)-tick);
        patch.durationBeats = endOf(g)-patch.startBeat;
    } else if (key==="move") patch.startBeat = clamp(snapped,lo,hi-g.durationBeats);
    else if (key==="end") patch.durationBeats = clamp(snapped,g.startBeat+tick,hi)-g.startBeat;
    else if (key==="note" || key==="velocity") patch[key] = clamp(Math.round(v),key==="note"?0:1,127);
    else {
        const pitch = g.pitch.map(p=>({...p}));
        if (key==="bend") pitch[k].semitones = clamp(v,-48,48);
        if (key==="time" && k>0 && k<pitch.length-1)
            pitch[k].t = clamp(v,pitch[k-1].t+.00001,pitch[k+1].t-.00001);
        patch.pitch = pitch;
    }
    return Groove.update(song,id,patch);
}

function pointEdit(g,k,addPoint) {
    const pitch = g.pitch.slice();
    if (addPoint) {
        k = Math.min(k,pitch.length-2);
        if (pitch[k+1].t-pitch[k].t < .00004) return {pitch,k};
        const t = (pitch[k].t+pitch[k+1].t)/2;
        pitch.splice(++k,0,{t,semitones:Groove.pitchAt(g,t)});
    } else if (k>0 && k<pitch.length-1) pitch.splice(k,1);
    return {pitch,k};
}
