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
