const test=require("node:test");
const assert=require("node:assert/strict");
const vm=require("node:vm"), fs=require("node:fs");
function script(ctx,...files) {
    vm.runInContext(files.map(n=>fs.readFileSync(__dirname+"/"+n,"utf8")).join("\n"),ctx);
}
function pair() {
    const wire=[], ui=[];
    function device(id,events,...files) {
        const ctx=vm.createContext({outlet:(i,msg)=>events.push([i,msg]),
            Buffer:class {},Task:class {repeat(){} cancel(){}},
            LiveAPI:class {
                constructor(_,p){this.id=p==="this_device"?id:10;}
                get(key) {
                    if (key==="tempo") return [120];
                    if (key==="devices") return ["id",11,"id",12];
                    return JSON.stringify({[key]:{display_name:key==="routing_type"?"Kick 2":"Post FX"}});
                }
            }});
        script(ctx,...files);
        ctx.initialize();
        return ctx;
    }
    const tx=device(12,wire,"../analyzer/gb_transmit.js","send.js");
    const rx=device(11,ui,"../analyzer/gb_receive.js","receive.js");
    ui.length=0;
    tx.rate=48000;
    tx.ring={framecount:()=>192000,peek:(c,start,n)=>Array.from({length:n},(_,i)=>
        c===1 ? (i===37?-.4:0) : (i===0?.7:i===24000?.6:0))};
    tx.tagScope(4.125,3000);
    return {tx,rx,ui,deliver(skip=-1,foreign=false){
        for(const [port,[cmd,...args]] of wire.filter(x=>x[0]===0)) {
            if(cmd==="gbwave" && args[7]===skip) continue;
            if (foreign) args[0]=20;
            rx[cmd](...args);
        }
        return ui.filter(([i])=>i===1).map(x=>x[1]);
    }};
}
test("real frame boundaries, signed extrema and PPQ survive the chunk protocol",()=>{
    const {tx,deliver}=pair();
    tx.transmit(0,24000);
    const [header,...parts]=deliver();
    assert.equal(header[0],"scopebegin");
    assert.equal(header[4],4);
    assert.equal(decodeURIComponent(header[5]),"Kick 2 / Post FX");
    assert.equal(header[8],37);
    const data=parts.flatMap(p=>p.slice(2));
    assert.equal(data.length,8192);
    assert.equal(data[6],-.4);
    assert.equal(data[4097],.7);
    assert.equal(data.at(-1),.6);
});
test("a lost packet or wrong parent cannot publish a partial trace",()=>{
    for (const foreign of [false,true]) {
        const {tx,deliver}=pair();
        tx.transmit(0,24000);
        assert.ok(!deliver(foreign?-1:256,foreign).some(m=>m[0]==="scopebegin"));
    }
});
test("reject off-grid intervals and jumps",()=>{
    for (const length of [23936,24000]) {
        const {tx,deliver}=pair();
        if (length===24000) tx.tagScope(2.5,0);
        tx.transmit(0,length);
        assert.equal(deliver().at(-1)[0],"scopeoff");
    }
});
test("beat selection skips disabled bars and clears on stale or edit",()=>{
    const {tx,deliver}=pair();
    tx.transmit(0,24000);
    const ctx=vm.createContext({mg:{redraw(){}},slots:[{enabled:true},{enabled:false},{enabled:true}],
        moving:true,drag:null});
    script(ctx,"../editor/sequence.js","view.js");
    const frames=deliver();
    for (const [cmd,...args] of frames) ctx[cmd](...args);
    assert.equal(ctx.traces.size,1);
    assert.equal(ctx.traces.get(8).ppq,4);
    ctx.scopeoff("Stale");
    assert.equal(ctx.traces.size,0);
    for (const [cmd,...args] of frames) ctx[cmd](...args);
    assert.equal(ctx.traces.size,0);
});
test("floating canvas paints both envelopes and zooms without editing MIDI",()=>{
    const {tx,deliver}=pair();
    tx.tagScope(1.1,2400);
    tx.transmit(0,24000);
    const labels=[];
    const mg=new Proxy({size:[1020,790],text_measure:s=>[s.length*6,10],
        show_text:s=>labels.push(s)},{
        get:(obj,key)=>obj[key] || ((...args)=>{
            for (const n of args) if (typeof n==="number") assert.ok(Number.isFinite(n));
        })
    });
    const ctx=vm.createContext({mgraphics:mg,outlet:()=>assert.fail("unexpected edit")});
    script(ctx,"../editor/gb_radial_ui.js","view.js");
    Object.assign(ctx,{large:true,ready:true,moving:true});
    for (const [cmd,...args] of deliver()) ctx[cmd](...args);
    ctx.paint();
    assert.ok(labels.includes("NEXT KICK"));
    ctx.onclick(400,650);
    assert.equal(ctx.zoom,2);
    ctx.paint();
    ctx.onclick(981,565);
    assert.equal(ctx.zoom,8);
    ctx.paint();
    ctx.running(0);
    ctx.paint();
    assert.ok(labels.some(s=>s.includes("Stopped")));
});
