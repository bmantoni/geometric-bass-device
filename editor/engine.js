// The native graph reads one bank while we patch the other at edit time.
inlets=1;
outlets=4;
var committed=null, livePlan=null, bank=0;
const pages=[[],[]], compiledBars=[], voices=new Map();
const silentRow=[0,0,0,8192];

function compileSlot(slot,index) {
    const key=Groove.serialize(slot.groove);
    const cached=compiledBars[index];
    if (cached && cached.key===key) return cached.rows;
    const rows=Groove.compile(slot.groove);
    // A timing or bend change keeps the native gate open. A note change,
    // different gesture, or next bar still produces a release and attack.
    const ids=slot.groove.gestures.map(g=>{
        const id=JSON.stringify([index,g.id,g.note]);
        if (!voices.has(id)) voices.set(id,voices.size+1);
        return voices.get(id);
    });
    for (const row of rows) if (row) row[0]=ids[row[0]-1];
    compiledBars[index]={key,rows};
    return rows;
}

function switchPlan(slots) {
    const plans=slots.map(compileSlot);
    const pagesToPlay=enabledSlots(slots).map(i=>plans[i]);
    const page=pages[bank], base=bank*65536;
    const ticks=Groove.PPQ*4;
    pagesToPlay.forEach((rows,i)=>{
        const previous=page[i];
        if (previous===rows) return;
        for (let t=0;t<ticks;t++) {
            const row=rows[t]||silentRow;
            if (previous) {
                const old=previous[t]||silentRow;
                if (old===row || (old[0]===row[0] && old[1]===row[1] &&
                    old[2]===row[2] && old[3]===row[3])) continue;
            }
            outlet(0,[base+i*ticks+t,...row]);
        }
        page[i]=rows;
    });
    outlet(1,[pagesToPlay.length*ticks,base]);
    bank=1-bank;
}

function applySequence(data,mode) {
    try {
        if (livePlan!==data) {
            switchPlan(unpackSequence(data));
            livePlan=data;
        }
        if (mode==="preview") return;
        if (mode==="save" && committed!==data) outlet(2,data);
        committed=data;
        outlet(3,["syncgroove",data]);
    } catch (e) {
        error("GB sequence rejected: "+e.message+"\n");
        if (committed && mode!=="restore") applySequence(committed,"restore");
    }
}
function initialize() {
    if (!committed) applySequence(packSequence(singleBar(example)),"restore");
}
function restore(data) {
    if (data && data!=="empty" && data!==committed) applySequence(data,"restore");
}
function previewgroove(data) { applySequence(data,"preview"); }
function replacegroove(data) { applySequence(data,"save"); }
