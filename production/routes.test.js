const test=require("node:test"), assert=require("node:assert/strict");
const vm=require("node:vm"),fs=require("node:fs");
const item=(identifier,display_name)=>({identifier,display_name});
const none=item(0,"No Input"),kick=item(3,"Kick"),snare=item(4,"Snare");
const fx=item(10,"Post FX"),mixer=item(12,"Post Mixer"),empty=item(1,"");
class Task { repeat(){} cancel(){} }
function run(ctx,file) {
    vm.runInContext(fs.readFileSync(__dirname+"/"+file,"utf8"),ctx);
}
function setup() {
    const io={routing_type:kick,routing_channel:mixer,
              available_routing_types:[kick,snare,none],
              available_routing_channels:[fx,mixer]};
    const writes=[],events=[];
    const ctx=vm.createContext({Task,outlet:(port,msg)=>events.push([port,msg]),
        LiveAPI:class {
            constructor(_,path) { this.id=path==="this_device"?12:10; }
            get(key){return JSON.stringify({[key]:io[key]});}
            set(key,value){
                io[key]=JSON.parse(value)[key];
                writes.push([key,io[key].identifier]);
                if(key==="routing_type"){
                    const connected=io[key].identifier!==0;
                    io.routing_channel=connected?mixer:empty;
                    io.available_routing_channels=connected?[fx,mixer]:[empty];
                }
            }
        }});
    run(ctx,"routes.js");
    ctx.initialize();
    return {ctx,io,writes,events};
}
test("recall and track list changes follow Live without routing writes",()=>{
    const {ctx,io,writes,events}=setup();
    assert.deepEqual(events.filter(e=>e[0]===0 && e[1][0]==="append").map(e=>e[1][1]),
                     ["Kick","Snare","No Input"]);
    assert.equal(ctx.menus[1].items[1].identifier,12);
    const count=events.length;
    ctx.refresh();
    assert.deepEqual(events.slice(count).map(e=>e[0]),[3]);
    io.available_routing_types=[none,snare,item(3,"New kick")];
    io.routing_type=io.available_routing_types[2];
    ctx.refresh();
    assert.equal(ctx.menus[0].items[2].display_name,"New kick");
    assert.deepEqual(writes,[]);
    assert.equal(events.at(-1)[1][3],1);
});
test("a new kick defaults to Post FX, explicit taps and No Input work",()=>{
    const {ctx,writes,events}=setup();
    ctx.source(1);
    ctx.tap(1);
    ctx.source(2);
    assert.deepEqual(writes,[["routing_type",4],["routing_channel",10],
                             ["routing_channel",12],["routing_type",0]]);
    assert.equal(events.at(-1)[1][3],0);
});
test("reject deleted sources and stale taps, disambiguate names",()=>{
    const {ctx,io,writes}=setup();
    io.available_routing_types=[kick,item(6,"Kick"),none];
    ctx.source(1);
    assert.deepEqual(writes,[]);
    assert.notEqual(ctx.menus[0].items[0].identifier,ctx.menus[0].items[1].identifier);
    ctx.refresh();
    io.routing_type=none;
    ctx.tap(0);
    assert.deepEqual(writes,[]);
    io.routing_type=kick;
    ctx.refresh();
    ctx.source(1);
    assert.equal(writes[0][1],6);
});
test("only downstream siblings pair and a missing or duplicate analyzer expires",()=>{
    let now=10000;
    const events=[];
    const ctx=vm.createContext({Task,Date:{now:()=>now},outlet:(port,msg)=>events.push([port,msg]),
        LiveAPI:class{
            constructor(_,path){this.id=path==="this_device"?11:10;}
            get(){return ["id",7,"id",11,"id",12,"id",13];}
        }});
    run(ctx,"../analyzer/gb_receive.js");
    run(ctx,"../scope/receive.js");
    run(ctx,"pair.js");
    ctx.initialize();
    ctx.gbroute(10,7,1,"Early");
    ctx.gbroute(20,12,1,"Other");
    ctx.expire();
    assert.match(ctx.pairedText,/MIDI only/);
    ctx.gbroute(10,12,1,"Kick");
    assert.match(ctx.pairedText,/Paired.*Kick/);
    ctx.gbroute(10,13,1,"Kick");
    assert.equal(ctx.allowScopeFrame(12),false);
    assert.match(ctx.pairedText,/Multiple/);
    now+=2500;
    ctx.expire();
    assert.match(ctx.pairedText,/MIDI only/);
    ctx.gbroute(10,12,0,"None");
    assert.equal(ctx.allowScopeFrame(12),false);
    assert.match(ctx.pairedText,/choose kick/);
});

test("two GeoBass rack chains accept only their own frames and disconnect independently",()=>{
    function rack(parent) {
        const ctx=vm.createContext({Task,Date:{now:()=>10000},outlet(){},
            LiveAPI:class {
                constructor(_,path){this.id=path==="this_device"?parent+1:parent;}
                get(){return ["id",parent+1,"id",parent+2,"id",parent+3];}
            }});
        run(ctx,"../analyzer/gb_receive.js");
        run(ctx,"../scope/receive.js");
        run(ctx,"pair.js");
        ctx.initialize();
        return ctx;
    }
    const a=rack(10), b=rack(20);
    for (const ctx of [a,b]) {
        for (const id of [10,20]) ctx.gbroute(id,id+3,1,"Kick"+id);
        for (const id of [20,10]) {
            ctx.gbframe(id,id+3,"e",1,48000,0,24000,id,"t10000",1,1,...Array(256).fill(0));
        }
        assert.equal(ctx.ignored,1);
        assert.equal(ctx.history.length,1);
    }
    assert.equal(a.currentFrame.attack,10);
    assert.equal(b.currentFrame.attack,20);
    for (const ctx of [a,b]) ctx.gbroute(10,13,0,"None");
    assert.equal(a.currentFrame,null);
    assert.equal(b.currentFrame.source,23);
    assert.match(b.pairedText,/Kick20/);
});
