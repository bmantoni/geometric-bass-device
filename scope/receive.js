// gbframe has already checked parent, downstream order, freshness and ambiguity.
var pending=null;
function gbmetrics(track,source,epoch,seq,cost,...values) {
    if (!matchesFrame(track,source,epoch,seq) || values.length!==248 ||
        !values.every(x=>Number.isFinite(x) && (x===2 || Math.abs(x)<=1))) return;
    currentFrame.analysis=values;
    currentFrame.cost=cost;
}
function matchesFrame(track,source,epoch,seq) {
    const f=currentFrame;
    return f && f.track===track && f.source===source && f.epoch===epoch &&
        f.seq===seq && Date.now()-f.arrival<1000;
}
function gbgap(...head) {
    if (matchesFrame(...head)) {
        pending=null;
        outlet(1,["scopeoff","Check%20kick%20routing%20or%20beat%20spacing"]);
    }
}
function gbwave(track,source,epoch,seq,ppq,route,bins,index,...chunk) {
    if (!matchesFrame(track,source,epoch,seq) || !Number.isInteger(ppq) ||
        bins<128 || bins>2048 || bins%128 || chunk.length!==256 ||
        !chunk.every(Number.isFinite) || !route) return;
    const f=currentFrame;
    if (index===0) pending={f,ppq,route,bins,data:[]};
    const p=pending;
    if (!p || p.f!==f || p.ppq!==ppq || p.route!==route || p.bins!==bins ||
        index!==p.data.length) return;
    p.data.push(...chunk);
    if (p.data.length!==6*bins) return;
    pending=null;
    f.scope={ppq,route,bins,channels:3};
    f.detail=p.data;
    if (f.analysis) {
        f.scope.computeMs=f.cost;
        f.scope.scores=[0,62,124,186].map(i=>f.analysis.slice(i,i+2));
    }
    history[history.length-1].scope=f.scope;
    outlet(1,["scopebegin",source,epoch,seq,ppq,route,f.rate,f.length,f.attack,bins]);
    if (f.analysis) outlet(1,["scopeanalysis",...f.analysis]);
    for (let i=0;i<p.data.length;i+=256) outlet(1,["scopepart",i,...p.data.slice(i,i+256)]);
}
