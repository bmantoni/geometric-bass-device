// Shared by the upstream audio test harness and MIDI composer.
inlets=1;
outlets=typeof gbroute==="function"?3:typeof gbwave==="function"?2:1;
var timer=null, currentFrame=null, history=[], parentId=0, receiverId=0;
var activeSources={}, ignored=0, received=0;
function report(s) {
    outlet(0,["set",s]);
    if (outlets>=2 && !currentFrame) outlet(1,["scopeoff",encodeURIComponent(s)]);
}
function initialize() {
    parentId=Number(new LiveAPI(null,"this_device canonical_parent").id);
    receiverId=Number(new LiveAPI(null,"this_device").id);
    currentFrame=null; activeSources={};
    if (timer) timer.cancel();
    timer=new Task(expire,this);
    timer.interval=250;
    timer.repeat();
    report(outlets===3?"Waiting for kick":"Waiting for analyzer   /   "+parentId+"."+receiverId);
}
function expire() {
    if (typeof updatePair==="function") updatePair();
    const now=Date.now();
    for (const key of Object.keys(activeSources))
        if (now-activeSources[key]>2000) delete activeSources[key];
    if (currentFrame && now-currentFrame.arrival>2000) {
        currentFrame=null;
        report("Stale   /   check kick, playback and analyzer");
    }
}
function notifydeleted() { if (timer) timer.cancel(); }
function gbframe(track,source,epoch,seq,rate,start,length,attack,stamp,first,next,...bins) {
    // Loading another instance can recompile a shared external script
    // without repeating the original device's live.thisdevice bang.
    if (!receiverId || !timer) initialize();
    received++;
    const now=Date.now();
    const age=now-Number(String(stamp).slice(1));
    if (bins.length!==256 || !bins.every(Number.isFinite) || !Number.isFinite(age) ||
        age<0 || age>1000 || rate<=0 || length<=0 || !track) { ignored++; return; }
    const parent=new LiveAPI(null,"this_device canonical_parent");
    parentId=Number(parent.id);
    if (!receiverId || track!==parentId) { ignored++; return; }
    const devices=parent.get("devices").map(Number);
    if (devices.indexOf(receiverId)<0 || devices.indexOf(source)<=devices.indexOf(receiverId)) {
        ignored++; return;
    }
    expire();
    if (typeof allowScopeFrame==="function" && !allowScopeFrame(source)) {
        ignored++;
        return;
    }
    activeSources[source]=now;
    if (Object.keys(activeSources).length>1) {
        currentFrame=null;
        report("Ambiguous   /   use one analyzer per track");
        return;
    }
    if (currentFrame && currentFrame.epoch===epoch && currentFrame.source===source &&
        seq<=currentFrame.seq) { ignored++; return; }
    const summary={track,source,epoch,seq,rate,start,length,attack,age,first,next,
        min:Math.min(...bins),max:Math.max(...bins)};
    currentFrame={...summary,bins,arrival:now};
    history.push(summary);
    if (history.length>32) history.shift();
    report("Beat "+seq+"   /   "+length+" samples   /   phase unverified");
}
function inspect(n) {
    if (!n) return;
    const f=new File("D:/dev/bass-device/m2-captures/link-"+Date.now()+".json","write","TEXT");
    if (!f.isopen) return;
    const json=JSON.stringify({parentId,receiverId,received,ignored,live:!!currentFrame,history,
        analysis:currentFrame && currentFrame.analysis,detail:currentFrame && currentFrame.detail,
        bins:currentFrame ? currentFrame.bins : []});
    // Max File.writestring truncated a detailed scope report at 32,767 bytes.
    try {
        for (let i=0;i<json.length;i+=8192) f.writestring(json.slice(i,i+8192));
    } finally { f.close(); }
}
