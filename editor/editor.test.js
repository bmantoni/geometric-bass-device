"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const G = require("../model/groove");
const initial = require("../model/example.json");

function setup() {
    const sent=[], saved=[];
    const mg=new Proxy({size:[460,160],text_measure:s=>[s.length*6,10]},{
        get:(obj,key)=>obj[key] || ((...args)=>{
            for (const x of args) if (typeof x==="number") assert.ok(Number.isFinite(x));
        })
    });
    function run(part,globals) {
        const c=vm.createContext(globals);
        vm.runInContext(fs.readFileSync(__dirname+"/gb_radial_"+part+".js","utf8"),c);
        return c;
    }
    const ui=run("ui",{mgraphics:mg,outlet:(i,[cmd,data])=>{
        sent.push(cmd); engine[cmd](data);
    }});
    const engine=run("engine",{error:assert.fail,outlet:(i,v)=>{
        if (i===2) saved.push(v);
        if (i===3) ui[v[0]](v[1]);
    }});
    engine.initialize();
    ui.paint();
    return {ui,engine,sent,saved,mg};
}

test("angles, full sweep and neighbor limits",()=>{
    const {ui}=setup();
    for (let b=0;b<4;b+=.125) assert.ok(Math.abs(ui.beatAt(...ui.polar(b,50))-b)<1e-8);
    assert.equal(ui.unwrap(.1,3.99),4.1);
    for (const key of ["start","move","end"]) for (const v of [-1,.9,2,5]) {
        const song=ui.edit(initial,"b",key,v,0,.125);
        G.compile(song);
        assert.ok(song.gestures[1].startBeat>=.55);
        assert.ok(song.gestures[1].startBeat+song.gestures[1].durationBeats<=3.7);
    }
    assert.equal(ui.edit(initial,"b","start",1.245,0,.25).gestures[1].startBeat,1.25);
});

test("one publication on release, resize, restore and redraw isolation",()=>{
    const {ui,engine,mg,saved,sent}=setup();
    ui.running(1); ui.playhead(6.75);
    mg.size=[920,320]; ui.onresize(); ui.paint();
    const pos=b=>ui.polar(b,71).map(v=>v*2);
    ui.onclick(...pos(1.2));
    ui.ondrag(...pos(1.32),1);
    ui.paint();
    assert.equal(sent.length,0);
    ui.ondrag(...pos(1.4),0);
    assert.deepEqual(sent,["replacegroove"]);
    assert.ok(Math.abs(engine.current.gestures[1].startBeat-1.4)<1e-9);
    const next=setup();
    next.engine.restore(saved[0]);
    assert.equal(G.serialize(next.ui.song),G.serialize(engine.current));
    assert.equal(next.saved.length,0);
});

test("radial pitch, fine controls and intermediate point edits",()=>{
    const {ui}=setup();
    ui.onclick(...ui.polar(1.56,ui.radius(-.2)));
    ui.ondrag(...ui.polar(1.56,ui.radius(-3)),0);
    assert.ok(Math.abs(ui.active().pitch[1].semitones+3)<1e-8);
    ui.paint(); ui.onclick(343,101);
    assert.ok(Math.abs(ui.active().pitch[1].semitones+2.99)<1e-8);
    ui.onclick(245,130);
    assert.equal(ui.active().pitch.length,4);
    ui.paint(); ui.onclick(280,130);
    assert.equal(ui.active().pitch.length,3);
});

test("insert in a gap, delete, select an empty beat and reset",()=>{
    const {ui}=setup();
    ui.onclick(...ui.polar(2,35)); ui.paint();
    assert.equal(ui.active(),undefined);
    ui.onclick(...ui.polar(2.3,54)); ui.paint();
    assert.equal(ui.song.gestures.length,4);
    ui.onclick(413,130); ui.paint();
    assert.equal(ui.song.gestures.length,3);
    ui.onclick(400,14);
    assert.equal(G.serialize(ui.song),G.serialize(initial));
});
