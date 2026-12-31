// Lab-only. Explicitly armed captures go to a sibling of the checkout.
inlets=1;
outlets=2;
var ready=false, startTask=null, stopTask=null;
const folder="D:/dev/bass-device/m2-captures/";
function statusLine(s) { outlet(1,["set",s]); }
function initialize() { ready=true; statusLine("Idle   /   Capture 1 records 10 seconds"); }
function readRoute(io,key) {
    const raw=io.get(key);
    try { return JSON.parse(String(raw)); } catch (_) { return raw; }
}
function inspect(n) {
    if (!ready || !n) return;
    try {
        const device=new LiveAPI(null,"this_device");
        const report={id:device.id,inputs:[]};
        const count=device.getcount("audio_inputs");
        for (let i=0;i<count;i++) {
            const io=new LiveAPI(null,"this_device audio_inputs "+i);
            const item={id:io.id};
            for (const key of ["routing_type","routing_channel","available_routing_types","available_routing_channels"])
                item[key]=readRoute(io,key);
            report.inputs.push(item);
        }
        const f=new File(folder+"inputs-"+Date.now()+".json","write","TEXT");
        if (!f.isopen) throw Error("Check capture directory");
        f.writestring(JSON.stringify(report));
        f.close();
        statusLine(count+" input pairs   /   Inspection saved");
    } catch(e) {statusLine(String(e));}
}
function choose(key,n) {
    if (!ready || !n) return;
    try {
        const dev=new LiveAPI(null,"this_device");
        if (dev.getcount("audio_inputs")!==2) throw Error("Expected two stereo inputs");
        const io=new LiveAPI(null,"this_device audio_inputs 1");
        const list="available_"+key+"s";
        const choice=readRoute(io,list)[list][n-1];
        if (!choice) throw Error("Unknown sidechain choice");
        io.set(key,JSON.stringify({[key]:choice}));
        statusLine("Requested "+choice.display_name);
    } catch(e) {statusLine(String(e));}
}
function source(n) { choose("routing_type",n); }
function tap(n) { choose("routing_channel",n); }
function finishTake() {
    if (startTask) startTask.cancel();
    if (stopTask) stopTask.cancel();
    outlet(0,0);
    startTask=stopTask=null;
    statusLine("Stopped   /   Reset Capture to 0 to rearm");
}
function capture(n) {
    if (!ready) return;
    if (!n) { if (startTask || stopTask) finishTake(); return; }
    if (startTask || stopTask) return;
    outlet(0,["samptype","float32"]);
    outlet(0,["open","wave",folder+"take-"+Date.now()+"-"+new LiveAPI(null,"this_device").id+".wav"]);
    startTask=new Task(function() {
        outlet(0,1);
        statusLine("Recording 4 channels   /   10 s max");
        stopTask=new Task(finishTake,this);
        stopTask.schedule(10000);
    },this);
    startTask.schedule(250);
}
