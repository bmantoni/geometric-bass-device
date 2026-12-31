// Both canvases and the engine use the same compact pattr representation.
const maxBars=8;
function singleBar(g) { return [{enabled:true, groove:g}]; }
function enabledSlots(slots) {
    return slots.map((slot,i)=>slot.enabled?i:-1).filter(i=>i>=0);
}
function packSequence(slots) {
    const data=slots.map(({enabled,groove})=>{
        Groove.validate(groove);
        check(groove.lengthBeats===4,"expected four beats");
        return [enabled,groove.gestures.map(g=>[g.id,g.startBeat,g.durationBeats,
            g.note,g.velocity,g.interpolation||null,g.pitch.map(p=>[p.t,p.semitones])])];
    });
    return "bars2_"+encodeURIComponent(JSON.stringify(data));
}
function unpackSequence(value) {
    const text=String(value);
    if (!text.startsWith("bars2_")) {
        const g=Groove.parse(decodeURIComponent(text));
        check(g.lengthBeats===4,"expected four beats");
        return singleBar(g);
    }
    const data=JSON.parse(decodeURIComponent(text.slice(6)));
    check(Array.isArray(data) && data.length>0 && data.length<=maxBars,"bar count");
    const slots=data.map(([enabled,items])=>{
        check(typeof enabled==="boolean","bar switch");
        const groove=Groove.empty();
        groove.gestures=items.map(([id,startBeat,durationBeats,note,velocity,curve,pts])=>{
            const g={id,startBeat,durationBeats,note,velocity,
                pitch:pts.map(([t,semitones])=>({t,semitones}))};
            if (curve!==null) g.interpolation=curve;
            return g;
        });
        return {enabled,groove:Groove.validate(groove)};
    });
    check(enabledSlots(slots).length,"no playing bars");
    return slots;
}
