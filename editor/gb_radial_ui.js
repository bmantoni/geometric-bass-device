// Pure groove operations. Shared by Node tests and Max V8 at edit time.


function check(condition, message) {
    if (!condition) throw new RangeError(message);
}

function fields(value, keys, name) {
    check(value && typeof value === "object" && !Array.isArray(value), name);
    for (const key of Object.keys(value)) check(keys.includes(key), name + ": unknown " + key);
}

function range(n, min, max, name) {
    check(Number.isFinite(n) && n >= min && n <= max, name);
    return n;
}

// Only collapse arithmetic noise (e.g. 0.1 + 0.2 beside 0.3).
function near(a, b, scale = 1) {
    return Math.abs(a - b) <= 4 * Number.EPSILON * Math.max(1, scale, Math.abs(a), Math.abs(b));
}

function validate(groove) {
    fields(groove, ["version", "lengthBeats", "gestures"], "groove");
    check(groove.version === 1, "unsupported groove version");
    const {lengthBeats, gestures} = groove;
    check(Number.isFinite(lengthBeats) && lengthBeats > 0, "lengthBeats");
    check(Array.isArray(gestures), "gestures");
    const ids = new Set();
    let end = 0;
    for (const g of gestures) {
        fields(g, ["id","startBeat","durationBeats","note","velocity","pitch","interpolation"], "gesture");
        check(typeof g.id === "string" && g.id.trim() && !ids.has(g.id), "missing or duplicate id");
        ids.add(g.id);
        range(g.startBeat, 0, lengthBeats, "startBeat");
        range(g.durationBeats, 0, lengthBeats, "durationBeats");
        check(g.startBeat >= end || near(g.startBeat, end), "overlap or unordered gesture");
        end = g.startBeat + g.durationBeats;
        check(!near(end, g.startBeat) && (end <= lengthBeats || near(end, lengthBeats)), "empty or crossing loop");
        check(Number.isInteger(g.note), "note");
        range(g.note, 0, 127, "note");
        check(Number.isInteger(g.velocity), "velocity");
        range(g.velocity, 1, 127, "velocity");
        check(!("interpolation" in g) || ["linear", "smooth"].includes(g.interpolation), "interpolation");
        check(Array.isArray(g.pitch) && g.pitch.length >= 2, "pitch");
        let last = -1;
        for (const p of g.pitch) {
            fields(p, ["t","semitones"], "point");
            range(p.t, 0, 1, "t");
            check(p.t > last, "pitch point order");
            range(p.semitones, -48, 48, "semitones");
            last = p.t;
        }
        check(g.pitch[0].t === 0 && last === 1, "pitch endpoints");
    }
    return groove;
}

function serialize(groove) { return JSON.stringify(validate(groove)); }
function parse(text) { return validate(JSON.parse(text)); }
function empty(lengthBeats = 4) { return validate({version:1, lengthBeats, gestures:[]}); }

function replace(groove, gestures) {
    gestures.sort((a,b) => a.startBeat - b.startBeat);
    return parse(serialize({...groove, gestures}));
}

function add(groove, gesture) {
    validate(groove);
    return replace(groove, [...groove.gestures, gesture]);
}

function update(groove, id, changes) {
    validate(groove);
    fields(changes, ["startBeat","durationBeats","note","velocity","pitch","interpolation"], "edit");
    check(groove.gestures.some(g => g.id === id), "unknown id");
    return replace(groove, groove.gestures.map(g => g.id === id ? {...g,...changes} : g));
}

function remove(groove, id) {
    validate(groove);
    const kept = groove.gestures.filter(g => g.id !== id);
    check(kept.length < groove.gestures.length, "unknown id");
    return replace(groove, kept);
}

function snap(beat, step = 0) {
    check(Number.isFinite(beat) && Number.isFinite(step) && step >= 0, "snap");
    if (!step) return beat;
    const result = Math.round(beat / step) * step;
    check(Number.isFinite(result), "snap resolution");
    return result;
}

function pitchAt(g, t) {
    range(t, 0, 1, "t");
    const points = g.pitch;
    for (let i = 1; i < points.length; ++i) {
        const a = points[i-1], b = points[i];
        if (t === b.t) return b.semitones;
        if (t < b.t) {
            const u = (t - a.t) / (b.t - a.t);
            const weight = g.interpolation === "smooth" ? u*u*(3-2*u) : u;
            return a.semitones + weight*(b.semitones - a.semitones);
        }
    }
    throw new RangeError("pitch endpoints");
}

function evaluate(groove, beat) {
    validate(groove);
    check(Number.isFinite(beat), "beat");
    if (beat < 0) return null;
    const remainder = beat % groove.lengthBeats;
    const phase = near(remainder, groove.lengthBeats, beat) ? 0 : remainder;
    for (const g of groove.gestures) {
        if (phase < g.startBeat && !near(phase, g.startBeat, beat)) break;
        const end = g.startBeat + g.durationBeats;
        if (phase < end && !near(phase, end, beat)) {
            const t = Math.max(0, (phase-g.startBeat)/g.durationBeats);
            return {id:g.id, note:g.note, velocity:g.velocity, semitones:pitchAt(g,t)};
        }
    }
    return null;
}

function bend14(semitones) {
    range(semitones, -48, 48, "semitones");
    return 8192 + Math.round(semitones * (semitones < 0 ? 8192 : 8191) / 48);
}

// Compile only on edits. Each row holds voice, MIDI note, velocity, pitch bend.
// Voice zero is always silent. A Max scheduler lookup never walks the curves.
const PPQ = 960;
function compile(groove) {
    validate(groove);
    const size = Math.round(groove.lengthBeats * PPQ);
    check(size >= 1 && size <= 64*PPQ, "playback length must be 1 tick to 64 beats");
    const rows = Array(size).fill(null);
    groove.gestures.forEach((g,i) => {
        const start = Math.round(g.startBeat * PPQ);
        const end = Math.round((g.startBeat + g.durationBeats) * PPQ);
        check(end > start, "gesture shorter than playback resolution: " + g.id);
        for (let tick = start; tick < end; ++tick) {
            const t = (tick-start) / (end-start);
            rows[tick] = [i+1, g.note, g.velocity, bend14(pitchAt(g,t))];
        }
    });
    return rows;
}

const Groove = {empty, validate, parse, serialize, add, update, remove, snap,
                pitchAt, evaluate, compile, bend14, PPQ};
if (typeof module !== "undefined") module.exports = Groove;

var example = {
  "version": 1,
  "lengthBeats": 4,
  "gestures": [
    {
      "id": "a",
      "startBeat": 0.25,
      "durationBeats": 0.30,
      "note": 36,
      "velocity": 96,
      "pitch": [{"t": 0, "semitones": 0}, {"t": 1, "semitones": 0}]
    },
    {
      "id": "b",
      "startBeat": 1.20,
      "durationBeats": 0.72,
      "note": 36,
      "velocity": 96,
      "pitch": [{"t": 0, "semitones": 0}, {"t": 0.5, "semitones": -0.2}, {"t": 1, "semitones": -2}]
    },
    {
      "id": "c",
      "startBeat": 3.70,
      "durationBeats": 0.22,
      "note": 36,
      "velocity": 96,
      "pitch": [{"t": 0, "semitones": 0}, {"t": 1, "semitones": 0}]
    }
  ]
};
// Both canvases and the engine use the same compact pattr representation.
const maxBars=8;
function singleBar(g) { return [{enabled:true, groove:g}]; }
function enabledSlots(slots) {
    return slots.map((slot,i)=>slot.enabled?i:-1).filter(i=>i>=0);
}
function packSequence(slots) {
    const data=slots.map(({enabled,groove})=>{
        Groove.validate(groove);
        check(groove.lengthBeats===4,"expected four beats");
        return [enabled,groove.gestures.map(g=>[g.id,g.startBeat,g.durationBeats,
            g.note,g.velocity,g.interpolation||null,g.pitch.map(p=>[p.t,p.semitones])])];
    });
    return "bars2_"+encodeURIComponent(JSON.stringify(data));
}
function unpackSequence(value) {
    const text=String(value);
    if (!text.startsWith("bars2_")) {
        const g=Groove.parse(decodeURIComponent(text));
        check(g.lengthBeats===4,"expected four beats");
        return singleBar(g);
    }
    const data=JSON.parse(decodeURIComponent(text.slice(6)));
    check(Array.isArray(data) && data.length>0 && data.length<=maxBars,"bar count");
    const slots=data.map(([enabled,items])=>{
        check(typeof enabled==="boolean","bar switch");
        const groove=Groove.empty();
        groove.gestures=items.map(([id,startBeat,durationBeats,note,velocity,curve,pts])=>{
            const g={id,startBeat,durationBeats,note,velocity,
                pitch:pts.map(([t,semitones])=>({t,semitones}))};
            if (curve!==null) g.interpolation=curve;
            return g;
        });
        return {enabled,groove:Groove.validate(groove)};
    });
    check(enabledSlots(slots).length,"no playing bars");
    return slots;
}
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
inlets = 1;
outlets = 2;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

var song = example, selected = "b", point = 1, beat = 1, step = 0;
var slots=singleBar(example), slot=0, ghosts=true, transportBeat=0;
var pendingPreview=null;
var phase = 0, moving = false, drag = null, hits = [], ready = false;
const mg = mgraphics;
const ink = [0.08,0.095,0.12], panel = [.15,.18,.215], dull = [.32,.39,.44],
    soft = [.68,.74,.78], white = [.94,.96,.97], mint = [.35,.9,.74], gold = [1,.72,.36];

function syncgroove(data) {
    cancelPreview();
    slots=unpackSequence(data);
    if (typeof scopeCommit==="function") scopeCommit();
    slot=Math.min(slot,slots.length-1);
    song=slots[slot].groove;
    drag = null;
    ready = true;
    if (!active()) selected = song.gestures.length ? song.gestures[0].id : null;
    if (active()) {
        point = Math.min(point,active().pitch.length-1);
        beat = Math.floor(active().startBeat);
    }
    mg.redraw();
}
function active() { return song.gestures.find(g=>g.id===selected); }
function playhead(v) {
    transportBeat=v;
    phase = ((v%4)+4)%4;
    if (moving) mg.redraw();
}
function running(v) {
    moving=!!v;
    if (typeof clearScope==="function") clearScope();
    mg.redraw();
}
function onresize() { mgraphics.redraw(); }
function scaleFactor() { return Math.min(mg.size[0]/460,mg.size[1]/160); }
function color(c) { mg.set_source_rgba(c[0],c[1],c[2],1); }
function dot(p,r,c) {
    color(c); mg.ellipse(p[0]-r,p[1]-r,2*r,2*r); mg.fill();
}
function rect(x,y,w,h,c) { color(c); mg.rectangle(x,y,w,h); mg.fill(); }
function label(s,x,y,c,size=11) {
    color(c); mg.select_font_face("Arial"); mg.set_font_size(size);
    mg.move_to(x-mg.text_measure(String(s))[0]/2,y+size*.34);
    mg.show_text(String(s));
}
function path(pts,c,w) {
    color(c); mg.set_line_width(w); mg.move_to(...pts[0]);
    for (let i=1;i<pts.length;i++) mg.line_to(...pts[i]);
    mg.stroke();
}
function arcPoints(g,rad) {
    const pts = [], n = Math.ceil(g.durationBeats*80);
    for (let i=0;i<=n;i++)
        pts.push(polar(g.startBeat+g.durationBeats*i/n,rad || radius(Groove.pitchAt(g,i/n))));
    return pts;
}
function handle(p,key,k) {
    dot(p,5,ink); dot(p,3.6,key==="bend" && k===point ? gold : white);
    if (key!=="bend") dot(p,1.8,ink);
    hits.push({p,key,k});
}
function wheel(g) {
    path(arcPoints({startBeat:0,durationBeats:4},54),panel,13);
    path(arcPoints({startBeat:0,durationBeats:4},54),dull,1);
    path([0,1,2,3,4].map(b=>polar(b,35)),dull,1);
    for (let b=0;b<4;b++) {
        path([polar(b,45),polar(b,64)],soft,1);
        dot(polar(b,35),b===beat?4:3,b===beat?gold:soft);
    }
    if (ghosts) slots.forEach((other,i)=>{
        if (i!==slot && other.enabled)
            for (const g of other.groove.gestures) path(arcPoints(g),[.39,.42,.46],1.2);
    });
    for (const item of song.gestures) {
        path(arcPoints(item,54),item===g?[.48,.34,.19]:[.12,.36,.34],11);
        path(arcPoints(item),item===g?gold:mint,3);
    }
    if (moving && playingSlot()===slot) {
        path([polar(phase,24),polar(phase,76)],white,1.4);
        dot(polar(phase,76),2.5,white);
    }
    if (g) {
        for (const b of [g.startBeat,endOf(g)]) path([polar(b,54),polar(b,71)],gold,1);
        handle(polar(g.startBeat,71),"start");
        handle(polar(endOf(g),71),"end");
        g.pitch.forEach((p,k)=>handle(polar(g.startBeat+g.durationBeats*p.t,radius(p.semitones)),"bend",k));
    }
    label("BEAT",80,73,soft,9); label(beat+1,80,88,gold,16);
}
function button(x,y,w,s,key,c=white,h=21) {
    rect(x,y,w,h,panel); label(s,x+w/2,y+h/2,c);
    if (key) hits.push({x,y,w,h,key});
}
function field(x,y,key,title,value,digits,unit,enabled=true) {
    label(title,x+45,y+5,soft,10);
    button(x,y+14,90,value.toFixed(digits),null,enabled?white:dull,22);
    if (!enabled) return;
    label("-",x+9,y+25,mint,14); label("+",x+81,y+25,mint,13);
    hits.push({x,y:y+14,w:90,h:22,key,value,unit});
}
// Only the popup receives expanded. Poll its window geometry at low priority
// while visible. Neither transport nor MIDI depends on this task.
var large=false, resizeTask=null;
function expanded() {
    large=true;
    if (!resizeTask) {
        resizeTask=new Task(fitWindow,this);
        resizeTask.interval=120;
    }
    resizeTask.cancel();
    resizeTask.repeat();
    mg.redraw();
}
function fitWindow() {
    const wind=this.patcher.wind;
    if (!wind.visible) { resizeTask.cancel(); return; }
    const [w,h]=wind.size;
    if (w>0 && h>0 && (mg.size[0]!==w || mg.size[1]!==h))
        this.box.rect=[0,0,w,h];
}
function notifydeleted() { if (resizeTask) resizeTask.cancel(); cancelPreview(); }

function focusview(data) {
    const f=JSON.parse(decodeURIComponent(String(data)));
    if (!slots[f.slot]) return;
    slot=f.slot; song=slots[slot].groove; ghosts=f.ghosts;
    if (f.selected && !song.gestures.some(g=>g.id===f.selected)) return;
    selected=f.selected; point=f.point; beat=f.beat; step=f.step;
    drag=null;
    mg.redraw();
}
function sendFocus() {
    outlet(1,["focusview",encodeURIComponent(JSON.stringify({selected,point,beat,step,slot,ghosts}))]);
}

// Each pane has its own transform. Retain the starting transform during drags.
function layout() {
    const [w,height]=mg.size;
    const h=typeof scopePaint==='function'?height*.695:height;
    const scale=Math.min(w/780,h/570,Math.max(1,w/1000));
    const split=w-330*scale;
    const size=Math.min(split-12*scale,h-136*scale);
    return {scale,split,h,strip:[(split-476*scale)/2,h-78*scale,scale],
            ring:[(split-size)/2,(h-size)/2-28*scale,size/160],
            controls:[split-144*scale,h/2-211*scale,scale]};
}
function coords(x,y,transform) {
    const [dx,dy,s]=transform;
    return [(x-dx)/s,(y-dy)/s];
}
function pane(t) { mg.save(); mg.translate(t[0],t[1]); mg.scale(t[2],t[2]); }

function detail(g) {
    label("PITCH   /   SEMITONES",307,192,soft,11);
    rect(166,212,282,152,panel);
    if (!g) return;
    const span=drag && drag.key==='plot' ? drag.hit.span : Math.max(2,...g.pitch.map(p=>Math.abs(p.semitones)));
    const py=st=>288-62*st/span;
    path([[178,288],[436,288]],dull,1);
    const pts=[];
    for (let i=0;i<=128;i++) pts.push([178+258*i/128,py(Groove.pitchAt(g,i/128))]);
    path(pts,mint,2);
    g.pitch.forEach((p,k)=>{
        const pos=[178+258*p.t,py(p.semitones)];
        dot(pos,7,ink); dot(pos,5,k===point?gold:white);
        hits.push({p:pos,key:"plot",k,span});
    });
    label("0%",183,379,soft); label("100%",428,379,soft);
    label("Range  +/- "+span.toFixed(2)+" st",307,379,soft);
    label("Drag points to shape the glide",307,407,mint,12);
}
function playingSlot() {
    const order=enabledSlots(slots);
    return order[((Math.floor(transportBeat/4)%order.length)+order.length)%order.length];
}
function strip() {
    const start=hits.length;
    const only=slots[slot].enabled && enabledSlots(slots).length===1;
    const full=slots.length===maxBars;
    for (let i=0;i<maxBars;i++) {
        const bar=slots[i], x=i*60;
        rect(x,0,55,28,i===slot?gold:panel);
        label(bar?String(i+1):"-",x+27,14,i===slot?ink:bar && bar.enabled?white:dull,14);
        if (bar) {
            hits.push({x,y:0,w:55,h:28,key:"slot"+i});
            if (!bar.enabled) rect(x+7,12,8,2,i===slot?ink:dull);
            if (moving && i===playingSlot()) rect(x,29,55,3,mint);
        }
    }
    button(0,39,116,"Duplicate",full?null:"duplicate",full?dull:mint,25);
    button(120,39,115,"+ Blank",full?null:"blank",full?dull:white,25);
    button(240,39,115,slots[slot].enabled?"Bar ON":"Bar OFF",only?null:"toggle",only?soft:white,25);
    button(360,39,115,ghosts?"Overlay ON":"Overlay OFF","ghosts",ghosts?mint:soft,25);
    for (let i=start;i<hits.length;i++) hits[i].strip=true;
}
function selectSlot(i) {
    slot=i; song=slots[i].groove;
    if (!active()) selected=song.gestures.length?song.gestures[0].id:null;
    point=0; beat=active()?Math.floor(active().startBeat):0;
}
function barAction(key) {
    if (key.startsWith("slot")) selectSlot(Number(key.slice(4)));
    if (key==="ghosts") ghosts=!ghosts;
    if (key==="toggle") {
        if (slots[slot].enabled && enabledSlots(slots).length===1) return;
        slots[slot].enabled=!slots[slot].enabled;
    }
    if (key==="duplicate" || key==="blank") {
        if (slots.length>=maxBars) return;
        slots.push({enabled:true,groove:key==="blank"?Groove.empty():Groove.parse(Groove.serialize(song))});
        selectSlot(slots.length-1);
    }
    if (["duplicate","blank","toggle"].includes(key)) commitView();
    sendFocus(); mg.redraw();
}
function expandedPaint(g) {
    const l=layout(), w=mg.size[0], h=l.h;
    if (typeof scopePaint==='function') scopePaint(l,g);
    rect(l.split,0,1,h,panel);
    pane(l.ring);
    wheel(g);
    mg.restore();
    pane(l.controls);
    controls(g);
    detail(g);
    mg.restore();
    label("EDIT   "+(slot+1)+"      /      "+(moving?"PLAY   "+(playingSlot()+1):"STOPPED"),l.split/2,23*l.scale,mint,13*l.scale);
    pane(l.strip);
    strip();
    mg.restore();
}

function paint() {
    const s=scaleFactor();
    hits = [];
    rect(0,0,mg.size[0],mg.size[1],ink);
    const g = active();
    if (large) return expandedPaint(g);
    mg.save(); mg.scale(s,s);
    wheel(g);
    controls(g);
    mg.restore();
}
function controls(g) {
    label("GB  /  RADIAL",205,15,mint,12);
    button(258,5,94,step===0?"Snap   OFF":step===.25?"Snap   1/16":"Snap   1/32","snap",mint);
    button(357,5,92,"Example","reset",soft);
    if (g) {
        const p=g.pitch[point];
        field(166,33,"start","START",g.startBeat,4,.001);
        field(262,33,"end","END",endOf(g),4,.001);
        field(358,33,"note","NOTE",g.note,0,1);
        field(166,76,"time","POINT %",p.t*100,2,.1,point>0 && point<g.pitch.length-1);
        field(262,76,"bend","BEND st",p.semitones,2,.01);
        field(358,76,"velocity","VELOCITY",g.velocity,0,1);
        button(166,119,61,"Pt "+(point+1)+"/"+g.pitch.length,"next",gold);
        button(231,119,33,"+ Pt","add",mint);
        const inner = point>0 && point<g.pitch.length-1;
        button(268,119,33,"- Pt",inner?"drop":null,inner?white:dull);
        button(305,119,56,g.interpolation==="smooth"?"Smooth":"Linear","curve");
        button(365,119,83,"Delete gesture","delete",gold);
    } else {
        label("Click the ring to add a gesture",307,72,white,14);
        label("Drag a white point inward or outward to bend",307,96,soft);
    }
    label(ready?"Edit bar "+(slot+1)+"    /    "+(moving?"Playing "+(playingSlot()+1):"Stopped")+"    /    Expand for sequence":"Waiting for engine",307,150,soft,10);
}

function commitView() {
    slots[slot].groove=song;
    outlet(0,["replacegroove",packSequence(slots)]);
}
function cancelPreview() {
    if (pendingPreview) pendingPreview.cancel();
    pendingPreview=null;
}
function draftview(data) {
    if (typeof scopeDraft==="function") scopeDraft();
    song=Groove.parse(decodeURIComponent(String(data)));
    if (active()) beat=Math.floor(active().startBeat);
    mg.redraw();
}
function previewNow() {
    pendingPreview=null;
    if (!drag) return;
    const data=Groove.serialize(song);
    if (data===drag.preview) return;
    drag.preview=data;
    drag.lastTime=Date.now();
    const draft=slots.slice();
    draft[slot]={...slots[slot],groove:song};
    outlet(0,["previewgroove",packSequence(draft)]);
    outlet(1,["draftview",encodeURIComponent(data)]);
}
function previewDrag() {
    if (pendingPreview) return;
    const wait=40-(Date.now()-(drag.lastTime||0));
    if (wait<=0) return previewNow();
    pendingPreview=new Task(previewNow,this);
    pendingPreview.schedule(wait);
}
function publish(before,force=false) {
    mg.redraw();
    if (force || Groove.serialize(before)!==Groove.serialize(song)) commitView();
    sendFocus();
}
function action(key) {
    const g=active(), before=song;
    if (key==="snap") step = step===0?.25:step===.25?.125:0;
    if (key==="reset") { song=example; selected="b"; point=1; beat=1; }
    if (key==="next") point=(point+1)%g.pitch.length;
    if (key==="delete") { song=Groove.remove(song,selected); selected=null; point=0; }
    if (key==="curve") song=Groove.update(song,selected,{
        interpolation:g.interpolation==="smooth"?"linear":"smooth"});
    if (key==="add" || key==="drop") {
        const changed=pointEdit(g,point,key==="add");
        point=changed.k;
        song=Groove.update(song,selected,{pitch:changed.pitch});
    }
    publish(before);
}
function onclick(x,y,buttonDown,cmd,shift) {
    if (!ready) return;
    const l=layout(), right=large && x>=l.split;
    if (large && y>=l.h && typeof scopeClick==="function") return scopeClick(l,x,y);
    if (large && !right && y>=l.strip[1]-3*l.scale) {
        const [sx,sy]=coords(x,y,l.strip);
        const h=hits.find(h=>h.strip && sx>=h.x && sx<h.x+h.w && sy>=h.y && sy<h.y+h.h);
        if (h) barAction(h.key);
        return;
    }
    const transform=large ? (right?l.controls:l.ring) : [0,0,scaleFactor()];
    [x,y]=coords(x,y,transform);
    if (large && !right && x>160) return;
    const b=beatAt(x,y), r=Math.hypot(x-80,y-80);
    let nearest=8, hit=null;
    for (const h of hits) {
        if (h.strip) continue;
        if (large && right !== (!h.p || h.key==="plot")) continue;
        if (h.p) {
            const d=Math.hypot(x-h.p[0],y-h.p[1]);
            if (d<nearest) { hit=h; nearest=d; }
        } else if (x>=h.x && x<h.x+h.w && y>=h.y && y<h.y+h.h) hit=h;
    }
    if (hit && !hit.p && !hit.unit) return action(hit.key);
    let key;
    if (hit) {
        if (shift && hit.p && hit.key!=="plot") return action("delete");
        key=hit.key;
        if (hit.k!==undefined) point=hit.k;
        if (hit.unit && Math.abs(x-hit.x-45)>30) {
            const v=hit.value+(x>hit.x+45?1:-1)*hit.unit;
            const before=song;
            song=edit(song,selected,key,key==="time"?v/100:v,point);
            return publish(before);
        }
    } else if (right) return;
    else if (r>=26 && r<41) {
        beat=Math.round(b)%4;
        const g=song.gestures.find(item=>Math.floor(item.startBeat)===beat);
        selected=g?g.id:null; point=0; mg.redraw(); sendFocus(); return;
    } else if (r>=41 && r<=76) {
        const found=Groove.evaluate(song,b);
        if (!found) {
            const added=insertAt(song,b,step);
            if (!added) return;
            const before=song;
            song=added.song; selected=added.id; point=0;
            beat=Math.floor(active().startBeat);
            return publish(before);
        }
        selected=found.id; point=0; key="move";
        if (shift) return action("delete");
    } else return;
    beat=Math.floor(active().startBeat);
    drag={before:song,key,hit,b,r,y,x,g:active(),transform};
    sendFocus();
    mg.redraw();
}
function ondrag(x,y,button) {
    if (!drag) return;
    const d=drag, g=d.g;
    [x,y]=coords(x,y,d.transform);
    if (Math.hypot(x-d.x,y-d.y)>1 || d.started) {
        d.started=true;
        if (d.hit && d.hit.unit) {
            const v=d.hit.value+Math.round(d.y-y)*d.hit.unit;
            song=edit(d.before,selected,d.key,d.key==="time"?v/100:v,point);
        } else if (d.key==="plot") {
            const p=g.pitch[point];
            const bent=edit(d.before,selected,"bend",p.semitones+(d.y-y)*d.hit.span/62,point);
            song=edit(bent,selected,"time",p.t+(x-d.x)/258,point);
        } else if (d.key==="bend") {
            const p=g.pitch[point], dr=Math.hypot(x-80,y-80)-d.r;
            const st=Math.sinh((radius(p.semitones)+dr-54)*Math.asinh(48)/14);
            song=edit(d.before,selected,"bend",st,point);
        } else {
            d.last=unwrap(beatAt(x,y),d.last===undefined?d.b:d.last);
            const base=d.key==="end"?endOf(g):g.startBeat;
            song=edit(d.before,selected,d.key,base+d.last-d.b,point,step);
        }
        // Returning to the grab point must undo even sub-tick roundoff.
        if (Math.hypot(x-d.x,y-d.y)<1e-6) song=d.before;
        beat=Math.floor(active().startBeat);
        mg.redraw();
    }
    if (button && d.started) previewDrag();
    if (!button) {
        cancelPreview();
        drag=null;
        publish(d.before,!!d.preview);
    }
}
