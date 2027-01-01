// Use PPQ only to identify a grid beat. Audio coordinates stay in samples.
var anchorBeat=null, anchorRoute="", period=0;
function scopeRoute() {
    const io=new LiveAPI(null,"this_device audio_inputs 1");
    function name(key) {
        const info=JSON.parse(String(io.get(key)))[key];
        return info && info.display_name;
    }
    const src=name("routing_type"),tap=name("routing_channel");
    return src && tap && src!=="No Input" ? encodeURIComponent(src+" / "+tap) : "";
}
function tagScope(ppq,lag) {
    anchorBeat=null;
    try {
        const tempo=Number(new LiveAPI(null,"live_set").get("tempo"));
        period=60*rate/tempo;
        const approx=ppq-lag/period;
        anchorRoute=scopeRoute();
        if (Number.isFinite(approx) && Math.abs(approx-Math.round(approx))<.22)
            anchorBeat=Math.round(approx);
    } catch (_) { anchorRoute=""; }
}
function publishScope(bass,kick,length) {
    let valid=false;
    try {
        valid=anchorBeat!==null && anchorRoute && anchorRoute===scopeRoute() &&
            Math.abs(length-period)<=Math.max(2,period*.001);
    } catch (_) {}
    const head=[parentId,deviceId,epoch,seq];
    if (!valid) { outlet(0,["gbgap",...head]); return; }
    // Keep each control list short. The final bin includes the next onset.
    const bins=Math.min(2048,Math.floor((length+1)/128)*128);
    // Sum before binning. Peaks in one bin can occur at different samples.
    const started=Date.now();
    const metrics=scopeMetrics(bass,kick,length,rate);
    outlet(0,["gbmetrics",...head,Date.now()-started,...metrics]);
    const sum=bass.map((v,i)=>v+kick[i]);
    const values=extrema(bass,bins).concat(extrema(kick,bins),extrema(sum,bins));
    for (let i=0;i<values.length;i+=256)
        outlet(0,["gbwave",...head,anchorBeat,anchorRoute,bins,i,...values.slice(i,i+256)]);
}
