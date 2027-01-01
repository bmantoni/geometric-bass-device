// Only the floating view receives scope messages. No audio is synthesized here.
var traces=new Map(), incoming=null, identity="", lastMessage=0, revision=0;
var scopeStatus="Waiting for analyzer and kick", zoom=1, center=.5;
const ice=[.39,.78,1], coral=[1,.57,.35];
const priorKick=[.60,.51,.46], priorBass=[.40,.51,.59];
var summing=false;
const sumColor=[.82,.68,1], priorSum=[.55,.48,.62];
var scopeOrder="", peerEditing=false;
function scopeDraft() { peerEditing=true; }
function scopeEditing() { return peerEditing || !!(drag && drag.started); }
function scopeCommit() {
    const order=enabledSlots(slots).join(",");
    peerEditing=false;
    if (scopeOrder!==order) {
        scopeOrder=order;
        clearScope();
        return;
    }
    // Keep each beat's last complete trace until that exact slot and beat return.
    revision=Date.now();
    incoming=null;
    for (const f of traces.values()) f.previous=true;
}
function clearScope() {
    revision=Date.now();
    traces.clear();
    incoming=null;
}
function scopeoff(message) {
    clearScope();
    scopeStatus=decodeURIComponent(String(message));
    mg.redraw();
}
function scopebegin(source,epoch,seq,ppq,route,rate,length,attack,bins) {
    const key=JSON.stringify([source,epoch,route,rate]);
    if (key!==identity) { traces.clear(); identity=key; }
    incoming={seq,ppq,route:decodeURIComponent(String(route)),rate,length,attack,bins,data:[]};
}
function scopeanalysis(...values) {
    if (incoming && values.length===248) incoming.analysis=values;
}
function scopepart(i,...values) {
    const f=incoming;
    if (!f || f.data.length!==i) return;
    f.data.push(...values);
    if (f.data.length!==f.bins*6) return;
    incoming=null;
    const now=Date.now(), ms=f.length*1000/f.rate;
    lastMessage=now;
    scopeStatus="Waiting for selected beat";
    const order=enabledSlots(slots);
    const index=((f.ppq%(4*order.length))+4*order.length)%(4*order.length);
    // Wait for a complete interval following a commit, including poll and transfer.
    if (moving && !scopeEditing() && now-revision>ms+250) {
        f.time=now;
        traces.set(order[Math.floor(index/4)]*4+index%4,f);
    }
    mg.redraw();
}
function headerScale(w) { return Math.min(1,w/880); }
var analysisBand=0;
const cancelInk=[1,.37,.44], reinforceInk=[.25,.84,.79];
function heatColor(value,previous) {
    if (value===2) return [.095,.115,.14];
    const hue=value<0?cancelInk:reinforceInk;
    const weight=Math.sqrt(Math.abs(value))*(previous?.36:1);
    return [.26,.29,.34].map((n,i)=>n+(hue[i]-n)*weight);
}
function drawAnalysis(f,left,previous,x,y,width) {
    const [w,h]=mg.size, scale=headerScale(w), hw=w/scale;
    const scores=f.analysis, index=analysisBand*62;
    const corr=scores?scores[index]:2, change=scores?scores[index+1]:2;
    const signed=(v,digits)=>(v>0?"+":"")+v.toFixed(digits);
    const tint=previous?soft:white;
    mg.save();
    mg.translate(0,h-29);
    mg.scale(scale,1);
    ["All","20-60 Hz","60-120 Hz","120-250 Hz"].forEach((name,i)=>{
        const a=28+i*76, on=i===analysisBand;
        rect(a,0,73,21,on?mint:panel);
        label(name,a+36,10,on?ink:white,10);
    });
    if (!scores || corr===2) {
        label(scores?"Insufficient signal in this band":"Analysis unavailable",hw/2+41,10,soft,11);
    } else {
        label("Beat correlation  "+signed(corr,2),hw/2-32,10,tint,11);
        label("Sum energy  "+signed(change*100,1)+"%",hw/2+121,10,tint,11);
    }
    label("Cancellation",hw-176,10,previous?soft:cancelInk,11);
    label("Reinforcement",hw-73,10,previous?soft:reinforceInk,11);
    mg.restore();
    if (!scores) return;
    // Align cells to the same zoom and sample origin as the envelopes.
    for (let j=0;j<60;j++) {
        const a=clamp((j/60-left)*zoom,0,1), b=clamp(((j+1)/60-left)*zoom,0,1);
        if (a>=b) continue;
        const score=scores[index+2+j];
        rect(x+a*width,y,(b-a)*width,12,heatColor(score,previous));
    }
}
function scopeClick(l,x,y) {
    const scale=headerScale(mg.size[0]), local=y-l.h;
    const w=mg.size[0]/scale;
    if (y>=mg.size[1]-29) {
        const bx=x/scale-28;
        if (bx>=0 && bx<304) analysisBand=Math.floor(bx/76);
        mg.redraw();
        return;
    }
    if (local<34) x/=scale;
    if (local>=7 && local<=29 && x>=w-368 && x<w-212) {
        summing=x<w-290;
    } else if (local<34 && x>=w-200) {
        const index=clamp(Math.floor((x-w+200)/46),0,3);
        zoom=[1,2,4,8][index];
        if (zoom===1) center=.5;
    } else if (local>=34 && local<mg.size[1]-l.h-76) {
        const left=clamp(center-.5/zoom,0,1-1/zoom);
        center=left+clamp((x-28)/(mg.size[0]-56),0,1)/zoom;
        zoom=Math.min(8,zoom*2);
    }
    mg.redraw();
}
function plotEnvelope(f,channel,x,y,w,h,left,c) {
    const count=f.bins/zoom, offset=Math.round(left*f.bins);
    const mid=y+h/2, gain=h*.46/Math.max(1,f.peak);
    const dx=w/count;
    color(c);
    mg.set_line_width(1.1);
    for (let j=0;j<count;j++) {
        const i=2*(channel*f.bins+offset+j), a=x+(j+.5)*dx;
        const hi=mid-gain*f.data[i+1],lo=mid-gain*f.data[i];
        if (j===0) mg.move_to(a,hi);
        else mg.line_to(a,hi);
        mg.line_to(a,lo);
    }
    mg.stroke();
}
function scopePaint(l,g) {
    const [w,h]=mg.size, top=l.h, x=28, y=top+43, width=w-56, height=h-y-77;
    if (height<16) return;
    const f=traces.get(slot*4+beat), now=Date.now();
    const age=f?now-f.time:Infinity;
    const editing=scopeEditing();
    const previous=f && (editing || f.previous);
    const cycle=(enabledSlots(slots).length*4+1)*1000*(f?f.length/f.rate:0)+500;
    const stale=f && (now-lastMessage>2000 ||
        (!editing && (previous?now-revision:age)>cycle));
    const disabled=!slots[slot].enabled;
    const status=!moving?"Stopped   /   play to capture":disabled?"Bar disabled":
        stale?"Stale capture   /   check playback and kick":!f?scopeStatus:"";
    const kickColor=previous?priorKick:coral, bassColor=previous?priorBass:ice;
    rect(0,top,w,1,dull);
    const scale=headerScale(w), hw=w/scale;
    const sumInk=previous?priorSum:sumColor;
    mg.save();
    mg.translate(0,top);
    mg.scale(scale,1);
    label("BAR "+(slot+1)+"   /   BEAT "+(beat+1),82,18,white,12);
    if (summing) label("KICK + BASS",201,18,sumInk,11);
    else {
        label("KICK",176,18,kickColor,11);
        label("BASS",226,18,bassColor,11);
    }
    label("MIDI",278,18,mint,11);
    label("Analyzer input  /  phase unverified",(hw-70)/2,18,gold,11);
    ["Summing","Overlay"].forEach((title,i)=>{
        const bx=hw-368+78*i, on=summing===(i===0);
        rect(bx,7,76,22,on?mint:panel);
        label(title,bx+38,18,on?ink:white,11);
    });
    [1,2,4,8].forEach((n,i)=>{
        rect(hw-200+46*i,7,40,22,n===zoom?mint:panel);
        label(n===1?"FULL":n+"x",hw-180+46*i,18,n===zoom?ink:white,10);
    });
    mg.restore();
    rect(x,y,width,height,[.047,.061,.081]);
    if (status) { label(status,w/2,y+height/2,soft,13); return; }
    if (!f.peak) f.peak=Math.max(1,...f.data.map(Math.abs));
    const left=Math.round(clamp(center-.5/zoom,0,1-1/zoom)*f.bins)/f.bins;
    const ms=1000*f.length/f.rate;
    drawAnalysis(f,left,previous,x,y+height+3,width);
    for (let j=0;j<=8;j++) {
        const a=x+width*j/8, pos=left+j/(8*zoom);
        rect(a,y,1,height,j%2?panel:dull);
        if (j%2===0) label((pos*ms).toFixed(1)+" ms",a,h-46,soft,10);
    }
    rect(x,y+height/2,width,1,dull);
    for (const item of song.gestures) {
        const a=clamp((item.startBeat-beat-left)*zoom,0,1);
        const b=clamp((endOf(item)-beat-left)*zoom,0,1);
        if (a>=b) continue;
        const c=item===g?mint:soft;
        rect(x+a*width,y+2,(b-a)*width,3,c);
        if (item.startBeat-beat>=left) rect(x+a*width,y,1,height,c);
        if (endOf(item)-beat<=left+1/zoom) rect(x+b*width,y,1,height,c);
    }
    if (summing) plotEnvelope(f,2,x,y,width,height,left,sumInk);
    else {
        plotEnvelope(f,1,x,y,width,height,left,kickColor);
        plotEnvelope(f,0,x,y,width,height,left,bassColor);
    }
    const start=left===0?"KICK":("+"+left.toFixed(3)+" beat");
    const end=left+1/zoom===1?"NEXT KICK":"+"+(left+1/zoom).toFixed(3)+" beat";
    label(start,68,y-8,kickColor,10);
    label(end,w-69,y-8,kickColor,10);
    if (previous) {
        const state=editing?"Editing":"Waiting for beat "+(beat+1);
        label("Previous capture   /   "+state,w/2,y-8,soft,10);
    } else label(f.route.slice(0,40)+"    /    "+f.rate/1000+" kHz    /    #"+f.seq,w/2,y-8,soft,10);
}
