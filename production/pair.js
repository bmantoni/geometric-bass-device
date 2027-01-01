// A heartbeat can show the selected route even while transport is stopped.
// Apply the same downstream and container checks used for audio summaries.
var peers={}, pairedText="", peerKey="";
function gbroute(parent,id,ready,encoded) {
    if (!receiverId || !timer) initialize();
    const container=new LiveAPI(null,"this_device canonical_parent");
    if (!receiverId || !parent || parent!==Number(container.id)) return;
    const ids=container.get("devices").map(Number);
    if (ids.indexOf(receiverId)<0 || ids.indexOf(id)<=ids.indexOf(receiverId)) return;
    const key=JSON.stringify([parent,id,ready,encoded]);
    peers[id]={time:Date.now(),ready:!!ready,label:decodeURIComponent(String(encoded)),key};
    updatePair();
}
function updatePair() {
    const now=Date.now();
    for (const id of Object.keys(peers)) if (now-peers[id].time>2400) delete peers[id];
    const ids=Object.keys(peers), peer=ids.length===1?peers[ids[0]]:null;
    const key=peer?peer.key:ids.length?"ambiguous":"missing";
    if (peerKey!==key) {
        if (peerKey) {
            currentFrame=null;
            activeSources={};
            outlet(1,["scopeoff",encodeURIComponent("Waiting for a complete beat")]);
        }
        peerKey=key;
    }
    const label=!ids.length?"No analyzer   /   MIDI only":
        !peer?"Multiple analyzers   /   keep one":
        !peer.ready?"Paired   /   choose kick source":
        "Paired   /   "+peer.label;
    if (pairedText!==label) {
        pairedText=label;
        outlet(2,["set",label]);
    }
}
function allowScopeFrame(id) {
    const ids=Object.keys(peers);
    return !ids.length || (ids.length===1 && ids[0]===String(id) && peers[id].ready);
}
