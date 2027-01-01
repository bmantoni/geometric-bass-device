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
    const tx=device(12,wire,"../analyzer/gb_transmit.js","analysis.js","send.js");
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
    const [header,metrics,...parts]=deliver();
    assert.equal(metrics[0],"scopeanalysis");
    assert.equal(metrics.length,249);
    assert.equal(header[0],"scopebegin");
    assert.equal(header[4],4);
    assert.equal(decodeURIComponent(header[5]),"Kick 2 / Post FX");
    assert.equal(header[8],37);
    const data=parts.flatMap(p=>p.slice(2));
    assert.equal(data.length,12288);
    assert.equal(data[6],-.4);
    assert.equal(data[4097],.7);
    assert.equal(data.at(-1),.6);
});
test("a lost packet or wrong parent cannot publish a partial trace",()=>{
    for (const foreign of [false,true]) {
        const {tx,deliver}=pair();
        tx.transmit(0,24000);
        assert.ok(!deliver(foreign?-1:8192,foreign).some(m=>m[0]==="scopebegin"));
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
    const capture=ctx.traces.get(1);
    assert.equal(capture.analysis.length,248);
    assert.ok(labels.some(s=>s.startsWith("Beat correlation")));
    for (let i=0;i<4;i++) {
        ctx.onclick(50+76*i,770);
        ctx.paint();
        assert.equal(ctx.analysisBand,i);
        assert.equal(ctx.zoom,8);
        assert.equal(ctx.traces.get(1),capture);
    }
    const channels=[];
    ctx.plotEnvelope=(f,ch)=>{assert.equal(f,capture);channels.push(ch);};
    ctx.onclick(690,565);
    ctx.paint();
    assert.deepEqual(channels,[2]);
    assert.ok(labels.includes("KICK + BASS"));
    assert.equal(ctx.zoom,8);
    mg.size=[660,600];
    ctx.onclick(100,585);
    assert.equal(ctx.analysisBand,1);
    ctx.onclick((880-250)*.75,ctx.layout().h+18);
    ctx.paint();
    assert.deepEqual(channels,[2,1,0]);
    assert.equal(ctx.zoom,8);
    ctx.running(0);
    ctx.paint();
    assert.ok(labels.some(s=>s.includes("Stopped")));
});
test("gesture edits keep the selected capture muted until its own full beat returns",()=>{
    let now=10000;
    const labels=[], colors=[];
    const mg=new Proxy({size:[1020,790],text_measure:s=>[s.length*6,10],
        show_text:s=>labels.push(s)}, {get:(obj,key)=>obj[key]||(()=>{})});
    const ctx=vm.createContext({mgraphics:mg,Date:{now:()=>now}});
    script(ctx,"../editor/gb_radial_ui.js","view.js");
    Object.assign(ctx,{large:true,moving:true,plotEnvelope:(...args)=>colors.push(args.at(-1))});
    const state=ctx.packSequence(ctx.slots);
    ctx.syncgroove(state);
    function frame(ppq,seq,source=12) {
        ctx.scopebegin(source,"epoch",seq,ppq,"Kick",48000,24000,37,128);
        ctx.scopepart(0,...Array(768).fill(.25));
    }
    function paint() {
        colors.length=labels.length=0;
        ctx.paint();
        return labels.find(s=>s.includes("Previous capture"));
    }
    now+=1000;
    frame(1,1);
    assert.equal(paint(),undefined);
    const live=colors.slice();
    assert.equal(live.length,2);
    ctx.drag={started:true};
    assert.match(paint(),/Editing/);
    const muted=colors.slice();
    assert.equal(muted.length,2);
    for (let i=0;i<2;i++) assert.notDeepEqual(muted[i],live[i]);
    now+=5000;
    frame(1,2);
    assert.match(paint(),/Editing/);
    ctx.syncgroove(state);
    assert.match(paint(),/Waiting for beat 2/);
    assert.deepEqual(colors,muted);
    now+=300;
    frame(1,3);
    now+=800;
    frame(2,4);
    assert.equal(ctx.traces.get(1).seq,1);
    assert.match(paint(),/Waiting/);
    frame(1,5);
    assert.equal(paint(),undefined);
    assert.deepEqual(colors,live);
    assert.equal(ctx.traces.get(1).seq,5);
    ctx.draftview(encodeURIComponent(JSON.stringify(ctx.song)));
    assert.match(paint(),/Editing/);
    ctx.syncgroove(state);
    assert.match(paint(),/Waiting/);
    frame(2,6,99);
    paint();
    assert.equal(colors.length,0);
    now+=1000;
    frame(1,7,99);
    ctx.syncgroove(ctx.packSequence([ctx.slots[0],ctx.slots[0]]));
    assert.equal(ctx.traces.size,0);
});
test("sum is sample-aligned, signed and unclipped before min/max reduction",()=>{
    const {tx,deliver}=pair();
    // Identical extrema in the first two bins but opposite interference.
    tx.ring.peek=(channel,start,n)=>{
        const values=Array(n).fill(0);
        values[0]=channel===1?.75:-.75;
        values[1]=-values[0];
        values[12]=.75;
        values[13]=-.75;
        values[channel===1?24:25]=.75;
        values[n-1]=channel===1?-.125:.5;
        return values;
    };
    tx.transmit(0,24000);
    const sum=deliver().slice(2).flatMap(p=>p.slice(2)).slice(8192);
    assert.deepEqual(sum.slice(0,6),[0,0,-1.5,1.5,0,.75]);
    assert.equal(sum.at(-1),.375);
});
test("foreign metrics, malformed values and stale sequences cannot attach to a frame",()=>{
    const {rx}=pair();
    rx.gbframe(10,12,"e",12,48000,0,24000,2,"t"+Date.now(),1,1,...Array(256).fill(0));
    const scores=Array(248).fill(.25);
    rx.gbmetrics(10,12,"e",11,1,...scores);
    rx.gbmetrics(10,13,"e",12,1,...scores);
    rx.gbmetrics(10,12,"e",12,1,...scores.slice(1));
    rx.gbmetrics(10,12,"e",12,1,NaN,...scores.slice(1));
    assert.equal(rx.currentFrame.analysis,undefined);
    rx.gbmetrics(10,12,"e",12,1,...scores);
    assert.equal(rx.currentFrame.analysis[0],.25);
    rx.gbframe(10,12,"e",13,48000,24000,24000,2,"t"+Date.now(),1,1,...Array(256).fill(0));
    assert.equal(rx.currentFrame.analysis,undefined);
});
test("LinkReport writes the complete frame within Max string limits",()=>{
    const {tx,rx,deliver}=pair();
    tx.transmit(0,24000);
    deliver();
    let text="", closed=false;
    rx.File=class {
        constructor(){this.isopen=true;}
        writestring(s){text+=s.slice(0,32767);}
        close(){closed=true;}
    };
    rx.currentFrame.detail.fill(.1234567890123);
    rx.inspect(1);
    assert.ok(closed && text.length>32767);
    const report=JSON.parse(text);
    assert.equal(report.detail.length,12288);
    assert.equal(report.analysis.length,248);
    assert.equal(report.bins.length,256);
});
