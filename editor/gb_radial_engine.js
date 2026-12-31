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
// The native graph reads one bank while we patch the other at edit time.
inlets=1;
outlets=4;
var committed=null, livePlan=null, bank=0;
const pages=[[],[]], compiledBars=[], voices=new Map();
const silentRow=[0,0,0,8192];

function compileSlot(slot,index) {
    const key=Groove.serialize(slot.groove);
    const cached=compiledBars[index];
    if (cached && cached.key===key) return cached.rows;
    const rows=Groove.compile(slot.groove);
    // A timing or bend change keeps the native gate open. A note change,
    // different gesture, or next bar still produces a release and attack.
    const ids=slot.groove.gestures.map(g=>{
        const id=JSON.stringify([index,g.id,g.note]);
        if (!voices.has(id)) voices.set(id,voices.size+1);
        return voices.get(id);
    });
    for (const row of rows) if (row) row[0]=ids[row[0]-1];
    compiledBars[index]={key,rows};
    return rows;
}

function switchPlan(slots) {
    const plans=slots.map(compileSlot);
    const pagesToPlay=enabledSlots(slots).map(i=>plans[i]);
    const page=pages[bank], base=bank*65536;
    const ticks=Groove.PPQ*4;
    pagesToPlay.forEach((rows,i)=>{
        const previous=page[i];
        if (previous===rows) return;
        for (let t=0;t<ticks;t++) {
            const row=rows[t]||silentRow;
            if (previous) {
                const old=previous[t]||silentRow;
                if (old===row || (old[0]===row[0] && old[1]===row[1] &&
                    old[2]===row[2] && old[3]===row[3])) continue;
            }
            outlet(0,[base+i*ticks+t,...row]);
        }
        page[i]=rows;
    });
    outlet(1,[pagesToPlay.length*ticks,base]);
    bank=1-bank;
}

function applySequence(data,mode) {
    try {
        if (livePlan!==data) {
            switchPlan(unpackSequence(data));
            livePlan=data;
        }
        if (mode==="preview") return;
        if (mode==="save" && committed!==data) outlet(2,data);
        committed=data;
        outlet(3,["syncgroove",data]);
    } catch (e) {
        error("GB sequence rejected: "+e.message+"\n");
        if (committed && mode!=="restore") applySequence(committed,"restore");
    }
}
function initialize() {
    if (!committed) applySequence(packSequence(singleBar(example)),"restore");
}
function restore(data) {
    if (data && data!=="empty" && data!==committed) applySequence(data,"restore");
}
function previewgroove(data) { applySequence(data,"preview"); }
function replacegroove(data) { applySequence(data,"save"); }
