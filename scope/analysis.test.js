const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"),vm=require("node:vm");
const engine=vm.createContext({});
vm.runInContext(fs.readFileSync(__dirname+"/analysis.js","utf8"),engine);
function tone(hz,f,shift=0) {
    return Array.from({length:hz/2},(_,i)=>.4*Math.sin(2*Math.PI*f*(i-shift)/hz));
}
function near(x,v,tol=1e-6) { assert.ok(Math.abs(v-x)<tol,x+" vs "+v); }

test("in-phase, polarity reversal, quarter period, different levels and silence",()=>{
    for (const hz of [44100,48000,96000]) {
        const a=tone(hz,40);
        for (const gain of [1,-1,-.25]) {
            const b=a.map(v=>v*gain);
            const data=engine.scopeMetrics(a,b,a.length,hz);
            for (const i of [0,62]) {
                near(data[i],Math.sign(gain));
                near(data[i+1],2*gain/(1+gain*gain));
                for (const heat of data.slice(i+2,i+62)) near(heat,data[i+1]);
            }
        }
        const q=engine.scopeMetrics(a,tone(hz,40,hz/160),a.length,hz);
        near(q[0],0);
        near(q[62],0,.03);
        const silent=engine.scopeMetrics(a,a.map(()=>0),a.length,hz);
        assert.ok(silent.every(v=>v===2));
    }
});
test("sub and upper bass separate opposite relationships",()=>{
    const low=tone(48000,36), high=tone(48000,180);
    const a=low.map((v,i)=>v+high[i]),b=low.map((v,i)=>v-high[i]);
    const scores=engine.scopeMetrics(a,b,a.length,48000);
    near(scores[0],0);
    assert.ok(scores[62]>.97 && scores[186]<-.97);
});
test("heat cells follow the sign reversal and exclude the next kick",()=>{
    const a=tone(48000,80), b=a.map((v,i)=>i<12000?v:-v);
    const m=engine.scopeMetrics([...a,1],[...b,1],a.length,48000);
    near(m[0],0);
    near(m[10],1);
    near(m[50],-1);
    assert.deepEqual(m,engine.scopeMetrics(a,b,a.length,48000));
});
test("one silent input stays unavailable below the gate even with strong correlation",()=>{
    const a=tone(48000,40);
    const gated=engine.scopeMetrics(a,a.map(v=>v*.0005),a.length,48000);
    assert.ok(gated.every(v=>v===2));
});
