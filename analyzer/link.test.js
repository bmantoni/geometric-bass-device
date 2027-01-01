const test=require("node:test");
const assert=require("node:assert/strict");
const vm=require("node:vm");
const fs=require("node:fs");

function harness(file,id) {
    const messages=[];
    let now=10000;
    const ctx=vm.createContext({
        Date:{now:()=>now},outlet:(port,value)=>messages.push([port,value]),
        LiveAPI:class {
            constructor(_,path){this.id=path==="this_device"?id:10;}
            get(){return ["id",11,"id",12,"id",13];}
        },
        Buffer:class {constructor(name){this.name=name;}},
        Task:class {repeat(){} cancel(){}}
    });
    vm.runInContext(fs.readFileSync(__dirname+"/"+file,"utf8"),ctx);
    ctx.initialize();
    return {ctx,messages,advance:ms=>now+=ms};
}

test("simultaneous senders bind different record and read buffers",()=>{
    const a=harness("gb_transmit.js",12), b=harness("gb_transmit.js",13);
    assert.notEqual(a.ctx.ring.name,b.ctx.ring.name);
    for (const {ctx,messages} of [a,b]) {
        assert.deepEqual(Array.from(messages[1][1]),["name",ctx.ring.name]);
        assert.deepEqual(Array.from(messages[2][1]),["set",ctx.ring.name]);
        assert.equal(messages[3][1],1);
    }
});

test("ring wrap, signed extrema and next onset reach the receiver",()=>{
    const {ctx,messages}=harness("gb_transmit.js",12);
    ctx.rate=48000;
    ctx.ring={framecount:()=>48000,peek:(channel,i,n)=>Array.from({length:n},(_,j)=>{
        const offset=(i+j+1000)%48000;
        if (channel===1) return offset===37?-.5:0;
        return offset===0?.3:offset===24000?.4:0;
    })};
    ctx.transmit(47000,71000);
    const frame=messages.find(m=>m[0]===0)[1];
    const rx=harness("gb_receive.js",11);
    rx.ctx.gbframe(...frame.slice(1));
    const f=rx.ctx.currentFrame;
    assert.equal(f.length,24000);
    assert.equal(f.attack,37);
    assert.equal(f.first,.3);
    assert.equal(f.next,.4);
    assert.equal(f.min,-.5);
    assert.equal(f.max,.4);
    assert.equal(f.bins.length,256);
    rx.advance(2100);
    rx.ctx.expire();
    assert.equal(rx.ctx.currentFrame,null);
});

test("foreign, duplicate, delayed and ambiguous data cannot replace a valid frame",()=>{
    const {ctx}=harness("gb_receive.js",11);
    function send(track,source,seq,stamp="t10000") {
        ctx.gbframe(track,source,"epoch",seq,48000,0,24000,37,stamp,1,1,...Array(256).fill(0));
    }
    send(20,12,1);
    send(10,11,1);
    send(10,12,1,"t8000");
    assert.equal(ctx.currentFrame,null);
    send(10,12,2); send(10,12,2); send(10,12,1);
    assert.equal(ctx.history.length,1);
    send(10,13,3);
    assert.equal(ctx.currentFrame,null);
});

test("a DSP rate change invalidates the beat and overrides buffer metadata",()=>{
    const {ctx}=harness("gb_transmit.js",12);
    ctx.ring={framecount:()=>192000,length:()=>4000};
    ctx.position(.1);
    assert.equal(ctx.cursor,-1);
    ctx.dsprate(48000);
    ctx.position(.25);
    ctx.lastKick=1234;
    ctx.dsprate(48000);
    assert.equal(ctx.lastKick,1234);
    ctx.dsprate(44100);
    assert.equal(ctx.lastKick,-1);
    assert.equal(ctx.cursor,-1);
    ctx.position(.5);
    assert.equal(ctx.rate,44100);
    assert.equal(ctx.cursor,96000);
});

test("adaptive gate shifts do not move the local kick anchor across ring wrap",()=>{
    const {ctx}=harness("gb_transmit.js",12);
    ctx.rate=48000;
    const signal=Array(5000).fill(0);
    [.02,.12,.24,.35,.6,.42].forEach((v,i)=>signal[(4998+i)%5000]=v);
    ctx.ring={framecount:()=>signal.length,peek:(ch,i,n)=>signal.slice(i,i+n)};
    assert.equal(ctx.onset(4998),5001);
    assert.equal(ctx.onset(5001),5001);
});
test("deferred frames recover a script reload without a live.thisdevice bang",()=>{
    const h=harness("gb_receive.js",11),ctx=h.ctx;
    vm.runInContext(fs.readFileSync(__dirname+"/gb_receive.js","utf8"),ctx);
    const send=track=>ctx.gbframe(track,12,"e",1,48000,0,24000,37,"t10000",1,1,...Array(256).fill(0));
    assert.equal(ctx.receiverId,0);
    send(20);
    assert.equal(ctx.receiverId,11);
    assert.equal(ctx.currentFrame,null);
    send(10);
    assert.equal(ctx.currentFrame.source,12);
    h.advance(2100);
    ctx.expire();
    assert.equal(ctx.currentFrame,null);
});
