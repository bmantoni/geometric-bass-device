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
// Appended to groove.js and the example by build.py. Runs only on edits.
inlets = 1;
outlets = 4;
var current = null;
var bank = 0;

function commit(next, save) {
    const rows = Groove.compile(next);
    const text = Groove.serialize(next);
    if (current && text === Groove.serialize(current)) return;
    const base = bank ? 0 : 65536;
    for (let i = 0; i < rows.length; ++i) {
        const row = rows[i] || [0,0,0,8192];
        outlet(0, [base+i, ...row]);
    }
    // The native side releases the old note before changing lookup banks.
    outlet(1, [rows.length, base]);
    current = next;
    bank = 1-bank;
    if (save) outlet(2, encodeURIComponent(text));
    if (typeof displayGroove === "function") return displayGroove(text);
    const b = current.gestures.find(g => g.id === "b");
    outlet(3, ["set", b ? "Slide note " + b.note : "No slide"]);
}

function initialize() {
    if (!current) commit(example, false);
}

function restore(data) {
    if (!data || data === "empty") return;
    try {
        commit(Groove.parse(decodeURIComponent(String(data))), false);
    } catch (e) {
        error("GB restore rejected: " + e.message + "\n");
    }
}

function replacegroove(data) {
    try {
        commit(Groove.parse(decodeURIComponent(String(data))), true);
    } catch (e) {
        error("GB edit rejected: " + e.message + "\n");
    }
}

function transpose(delta) {
    try {
        const b = current.gestures.find(g => g.id === "b");
        if (!b) throw new Error("no gesture b");
        commit(Groove.update(current, "b", {note:b.note + delta}), true);
    } catch (e) {
        error("GB transpose rejected: " + e.message + "\n");
    }
}

function resetgroove() {
    commit(example, true);
}

function displayGroove(text) {
    outlet(3, ["syncgroove", encodeURIComponent(text)]);
}
