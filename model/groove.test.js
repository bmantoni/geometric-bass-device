"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const G = require("./groove");
const sample = require("./example.json");
const [a,b,c] = sample.gestures;
const close = (x,y) => assert.ok(Math.abs(x-y) < 1e-12, x + " != " + y);

test("exact v1 round trip and explicit defaults", () => {
    assert.deepEqual(G.parse(G.serialize(sample)), sample);
    assert.deepEqual(G.empty(), {version:1, lengthBeats:4, gestures:[]});
    assert.equal(G.evaluate(G.empty(), 1), null);
    assert.throws(() => G.parse('{"version":2}'), /version/);
    assert.throws(() => G.validate({...sample, extra:1}));
    assert.throws(() => G.empty(0));
});

test("half-open boundaries, silence, preroll and loop wrap", () => {
    for (const time of [-.5,0,.24999,.55,1.19,1.92,2,2.5,3,3.92,4])
        assert.equal(G.evaluate(sample,time), null);
    for (const g of sample.gestures) {
        for (const bar of [0,1,32,1000]) {
            assert.equal(G.evaluate(sample, bar*4+g.startBeat)?.id, g.id);
            assert.equal(G.evaluate(sample, bar*4+g.startBeat+g.durationBeats), null);
        }
    }
    const whole = G.add(G.empty(1.5), {...a,startBeat:0,durationBeats:1.5});
    assert.deepEqual(G.evaluate(whole,0), G.evaluate(whole,1.5));
});

test("linear segments and smooth cubic use exact endpoints", () => {
    for (const point of b.pitch) assert.equal(G.pitchAt(b,point.t), point.semitones);
    close(G.pitchAt(b,.75),-1.1);
    close(G.pitchAt({...b,interpolation:"smooth"},.125),-.03125);
    close(G.evaluate(sample,1.56).semitones,-.2);
    assert.throws(() => G.pitchAt(b,1.1));
});

test("unsnapped timing and explicit nearest-grid operations", () => {
    const t = .2718281828;
    const moved = G.update(sample,"a",{startBeat:t});
    assert.equal(G.snap(t),t);
    assert.equal(G.snap(t,.125),.25);
    assert.equal(G.snap(.375,.25),.5);
    assert.equal(G.evaluate(moved,t-1e-7),null);
    assert.equal(G.evaluate(moved,t).id,"a");
    assert.equal(G.parse(G.serialize(moved)).gestures[0].startBeat,t);
    assert.throws(() => G.snap(t,-1));
});

test("edits are detached, preserve normalized pitch and maintain onset order", () => {
    const first = G.add(G.add(G.empty(),c),a);
    const rebuilt = G.add(first,b);
    assert.deepEqual(rebuilt, sample);
    const moved = G.update(rebuilt,"b",{durationBeats:.4,startBeat:0.7});
    close(G.evaluate(moved,.9).semitones,-.2);
    moved.gestures[1].pitch[0].semitones = 3;
    assert.equal(b.pitch[0].semitones,0);
    assert.deepEqual(G.remove(rebuilt,"b"),first);
    assert.throws(() => G.update(sample,"b",{id:"new"}));
    assert.throws(() => G.remove(sample,"missing"));
    assert.throws(() => G.update(sample,"missing",{note:45}));
});

test("reject duplicate, crossing, unordered and overlapping gestures", () => {
    assert.throws(() => G.add(sample,{...a,startBeat:2}));
    assert.throws(() => G.update(sample,"c",{durationBeats:.31}));
    assert.throws(() => G.update(sample,"b",{startBeat:.54}));
    assert.throws(() => G.validate({...sample,gestures:[b,a]}));
    let g = G.add(G.empty(),{...a,startBeat:.1,durationBeats:.2});
    g = G.add(g,{...b,startBeat:.3});
    assert.equal(G.evaluate(g,.3).id,"b");
});

test("invalid MIDI, curve, NaN and infinity fail before serialization", () => {
    for (const changes of [{note:-1},{note:128},{velocity:0},{velocity:1.5},
        {durationBeats:0},{startBeat:Infinity},{startBeat:NaN},{interpolation:"random"},
        {pitch:[]},{pitch:b.pitch.slice(1)},{pitch:b.pitch.slice(0,2)},
        {pitch:[...b.pitch,b.pitch[2]]},{pitch:[b.pitch[0],{t:1,semitones:49}]},
        {pitch:[b.pitch[0],{t:1,semitones:NaN}]}])
        assert.throws(() => G.update(sample,"b",changes));
    assert.throws(() => G.evaluate(sample,NaN));
});

test("compile to bounded Max lookup rows with rests, velocity and exact center", () => {
    const rows = G.compile(sample);
    assert.equal(rows.length,3840);
    assert.equal(rows[239],null);
    assert.deepEqual(rows[240],[1,36,96,8192]);
    assert.equal(rows[528],null);
    assert.deepEqual(rows[1152],[2,36,96,8192]);
    assert.ok(rows.slice(1920,2880).every(x=>x===null));
    assert.deepEqual(rows[3552],[3,36,96,8192]);
    assert.equal(rows.at(-1),null);
    assert.deepEqual([-48,0,48].map(G.bend14),[0,8192,16383]);
    assert.throws(()=>G.compile(G.update(sample,"a",{durationBeats:.00001})));
    assert.throws(()=>G.compile(G.empty(65)));
});
