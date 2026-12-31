"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const G = require("../model/groove");
const initial = require("../model/example.json");

function setup() {
    const sent=[], saved=[], writes=[], plans=[];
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
    const views=[];
    function makeView(graphics) { return run("ui",{mgraphics:graphics,outlet:(i,[cmd,data])=>{
        if (i===1) return views.forEach(view=>{if(view.mgraphics!==graphics) view[cmd](data);});
        sent.push(cmd); engine[cmd](data);
    }}); }
    const ui=makeView(mg);
    const big=Object.create(mg);
    big.size=[900,700];
    const popup=makeView(big);
    popup.large=true;
    views.push(ui,popup);
    const engine=run("engine",{error:assert.fail,outlet:(i,v)=>{
        if (i===0) writes.push(v);
        if (i===1) plans.push(v);
        if (i===2) saved.push(v);
        if (i===3) views.forEach(view=>view[v[0]](v[1]));
    }});
    engine.initialize();
    ui.paint();
    return {ui,engine,sent,saved,mg,popup,writes,plans};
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

test("live preview and one save on release, resize, restore and redraw isolation",()=>{
    const {ui,engine,mg,saved,sent}=setup();
    ui.running(1); ui.playhead(6.75);
    mg.size=[920,320]; ui.onresize(); ui.paint();
    const pos=b=>ui.polar(b,71).map(v=>v*2);
    ui.onclick(...pos(1.2));
    ui.ondrag(...pos(1.32),1);
    ui.paint();
    assert.deepEqual(sent,["previewgroove"]);
    assert.equal(saved.length,0);
    ui.ondrag(...pos(1.4),0);
    assert.deepEqual(sent,["previewgroove","replacegroove"]);
    assert.ok(Math.abs(engine.unpackSequence(engine.committed)[0].groove.gestures[1].startBeat-1.4)<1e-9);
    const next=setup();
    next.engine.restore(saved[0]);
    assert.equal(G.serialize(next.ui.song),G.serialize(engine.unpackSequence(engine.committed)[0].groove));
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

test("dual views exchange focus, edits and detailed pitch without double publishing",()=>{
    const {ui,popup,sent,saved}=setup();
    ui.onclick(303,15);
    assert.equal(popup.step,.25);
    assert.equal(sent.length,0);
    for (const size of [[900,700],[1150,740],[650,480]]) {
        popup.mgraphics.size=size;
        popup.paint();
        const [x,y,s]=popup.layout().controls;
        const pt=popup.hits.find(h=>h.key==="plot" && h.k===1).p;
        popup.onclick(x+s*pt[0],y+s*pt[1]);
        popup.ondrag(x+s*(pt[0]+12),y+s*(pt[1]+8),1);
        assert.equal(popup.active().pitch[1].t,ui.active().pitch[1].t);
        popup.ondrag(x+s*(pt[0]+12),y+s*(pt[1]+8),0);
        assert.equal(G.serialize(ui.song),G.serialize(popup.song));
    }
    assert.equal(saved.length,3);
    ui.paint(); ui.onclick(440,58);
    assert.equal(popup.active().note,37);
    assert.equal(sent.length,7);
    popup.paint();
    const [x,y,s]=popup.layout().ring;
    const [a,b]=popup.polar(2.5,54);
    popup.onclick(x+s*a,y+s*b);
    assert.equal(ui.active().startBeat,2.5);
    assert.equal(sent.length,8);
});

test("resize task stops on close and restarts without touching the engine",()=>{
    const {popup,sent}=setup();
    const wind={visible:true,size:[960,740]};
    popup.patcher={wind}; popup.box={};
    popup.Task=class {
        constructor(fn,ctx) { this.tick=fn.bind(ctx); }
        repeat() { this.running=true; }
        cancel() { this.running=false; }
    };
    popup.expanded();
    const task=popup.resizeTask;
    task.tick();
    assert.deepEqual(Array.from(popup.box.rect),[0,0,960,740]);
    wind.visible=false; task.tick();
    assert.equal(task.running,false);
    wind.visible=true; popup.expanded();
    assert.equal(popup.resizeTask,task);
    assert.equal(task.running,true);
    popup.notifydeleted();
    assert.equal(task.running,false);
    assert.equal(sent.length,0);
});

test("duplicate, edit independently, skip, overlay and recall",()=>{
    const {ui,popup,saved,plans,writes,engine}=setup();
    function click(x,y) {
        popup.paint();
        const [left,top,s]=popup.layout().strip;
        popup.onclick(left+x*s,top+y*s);
    }
    click(52,50);
    assert.equal(ui.slot,1);
    assert.equal(plans.at(-1)[0],7680);
    assert.notEqual(writes.find(r=>r[0]===65536+240)[1],
                    writes.find(r=>r[0]===65536+3840+240)[1]);
    ui.paint(); ui.onclick(438,58);
    assert.equal(popup.active().note,37);
    assert.equal(popup.slots[0].groove.gestures[1].note,36);
    click(50,50);
    assert.equal(ui.slot,2);
    click(83,15); click(298,50);
    assert.equal(plans.at(-1)[0],7680);
    ui.playhead(4); assert.equal(ui.playingSlot(),2);
    ui.playhead(8); assert.equal(ui.playingSlot(),0);
    click(420,50); assert.equal(ui.ghosts,false);
    const next=setup();
    next.engine.restore(saved.at(-1));
    assert.equal(next.ui.packSequence(next.ui.slots),engine.committed);
    assert.equal(next.ui.slots[1].enabled,false);
    assert.equal(next.saved.length,0);
    click(18,15); click(298,50); click(138,15); click(298,50);
    assert.equal(ui.slots[2].enabled,true);
    assert.equal(plans.at(-1)[0],3840);
});

test("stable gate across drag, exact rollback, sparse writes and note change",()=>{
    const {ui,engine,saved,writes,plans}=setup();
    const original=engine.committed;
    const pos=b=>ui.polar(b,71);
    const voice=writes[1450][1];
    ui.onclick(...pos(1.2));
    ui.ondrag(...pos(1.3),1);
    assert.equal(writes[3840+1450][1],voice);
    assert.notEqual(engine.livePlan,original);
    assert.equal(engine.committed,original);
    ui.ondrag(...pos(1.2),0);
    assert.equal(engine.livePlan,original);
    assert.equal(saved.length,0);
    assert.equal(writes.length,7680);
    ui.paint(); ui.onclick(440,58);
    const base=plans.at(-1)[1];
    assert.notEqual(writes.findLast(r=>r[0]===base+1450)[1],voice);
    assert.ok(writes.length<7680+800);
});

test("eight bars, legacy restore and shift-click deletion",()=>{
    const {ui,popup,engine,plans}=setup();
    engine.restore(encodeURIComponent(G.serialize(initial)));
    for (let i=0;i<9;i++) popup.barAction("duplicate");
    assert.equal(ui.slots.length,8);
    assert.equal(plans.at(-1)[0],30720);
    ui.paint(); ui.onclick(...ui.polar(.4,54),1,0,1);
    assert.equal(popup.song.gestures.length,2);
    assert.equal(popup.slots[0].groove.gestures.length,3);
    popup.barAction("slot0"); assert.equal(ui.song.gestures.length,3);
});
