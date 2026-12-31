"use strict";
// Compare an unedited, beat-zero lab take to the compiled example.
// Partial final bars are allowed. A missed tick is normal between host reports.
const G = require("../model/groove");
const example = require("../model/example.json");

function compare(csv, slideNote = 36) {
    const groove = G.update(example, "b", {note:slideNote});
    const rows = G.compile(groove);
    const bends = rows.filter(row => row && row[0] === 2).map(row => row[3]);
    let held = null, notes = 0, slides = 0, samples = 0, index = 0;
    let needCenter = false;
    const [header,...lines] = csv.trim().split(/\r?\n/);
    if (header !== "seconds,status,data1,data2") throw Error("invalid trace header");
    for (const line of lines) {
        const [time,status,n,v] = line.split(",").map(Number);
        const fail = reason => { throw Error(reason + " at " + time + "s"); };
        if (needCenter) {
            if (status !== 225 || n !== 0 || v !== 64) fail("missing center");
            needCenter = false;
        } else if (status === 145) {
            const expected = groove.gestures[notes % 3];
            if (held || n !== expected.note || v !== expected.velocity) fail("attack");
            held = expected;
            index = 0;
            notes++;
        } else if (status === 129) {
            if (!held || held.note !== n || v !== 0) fail("release");
            if (held.id === "b") {
                if (index < bends.length * .95) fail("incomplete slide");
                slides++;
            }
            held = null;
            needCenter = true;
        } else if (status === 225) {
            if (!held || held.id !== "b") fail("bend outside slide");
            const found = bends.indexOf(n+128*v,index);
            if (found < 0) fail("bend outside ordered plan");
            index = found+1;
            samples++;
        } else fail("channel or message");
    }
    if (held || needCenter || notes < 3) throw Error("unfinished trace");
    return {notes,slides,samples};
}

module.exports = compare;
if (require.main === module) {
    const csv = require("node:fs").readFileSync(process.argv[2],"utf8");
    console.log(compare(csv, Number(process.argv[3] || 36)));
}
