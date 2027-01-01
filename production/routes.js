// The host owns the route. Menu indices are transient and never persisted.
inlets=1;
outlets=5;
var router=null, menus=[null,null], updating=false, lastRoute="", lastStatus="";
var pendingSource=null, notice="", until=0;
function readIO(io,key) {
    const raw=io.get(key);
    return (typeof raw==="object" && raw && key in raw?raw:JSON.parse(String(raw)))[key];
}
function keyOf(item) {
    return item && item.identifier!=null ? String(item.identifier) : "";
}
function ioPair() {
    return new LiveAPI(null,"this_device audio_inputs 1");
}
function describe(io,key) {
    const items=readIO(io,"available_"+key+"s");
    if (!Array.isArray(items)) throw Error("Routing not ready");
    return {items,current:readIO(io,key)};
}
function display(port,list,owner) {
    const items=list.items.slice();
    let selected=items.findIndex(x=>keyOf(x)===keyOf(list.current));
    if (selected<0) {
        selected=items.length;
        items.push(null);
    }
    const signature=JSON.stringify([owner,items,selected]);
    const old=menus[port];
    if (old && old.signature===signature) return;
    menus[port]={owner,items,signature};
    updating=true;
    try {
        outlet(port,"clear");
        items.forEach((item,i)=>{
            let name=item && item.display_name || (port===0?"Choose source":"Unavailable");
            if (items.some((other,j)=>j!==i && other && other.display_name===name))
                name+="  ["+(i+1)+"]";
            outlet(port,["append",name]);
        });
        outlet(port,["set",selected]);
    } finally { updating=false; }
}
function status(text) {
    if (lastStatus!==text) outlet(2,["set",text]);
    lastStatus=text;
}
function warn(text) {
    notice=text;
    until=Date.now()+2500;
    status(text);
}
function assign(io,key,item) {
    io.set(key,JSON.stringify({[key]:item}));
}
function choose(port,index) {
    if (updating || !menus[port]) return;
    const menu=menus[port], item=menu.items[index];
    const key=port?"routing_channel":"routing_type";
    menus[port]=null;
    pendingSource=null;
    try {
        const io=ioPair();
        if (port && menu.owner!==keyOf(readIO(io,"routing_type")))
            throw Error("Source changed");
        const current=describe(io,key);
        if (!item || !keyOf(item)) throw Error("Unknown selection");
        const match=current.items.find(x=>keyOf(x)===keyOf(item) && x.display_name===item.display_name);
        if (!match) throw Error("Route unavailable");
        until=0;
        if (keyOf(match)!==keyOf(current.current)) {
            assign(io,key,match);
            if (!port && keyOf(match)!=="0")
                pendingSource={id:keyOf(match),deadline:Date.now()+1600};
        }
    } catch (_) { warn("Route changed or unavailable. Choose again."); }
    refresh();
}
function source(n) { choose(0,n); }
function tap(n) { choose(1,n); }
function refresh() {
    try {
        const io=ioPair(), src=describe(io,"routing_type"), id=keyOf(src.current);
        let channel=describe(io,"routing_channel");
        if (pendingSource) {
            if (Date.now()>pendingSource.deadline) pendingSource=null;
            else if (pendingSource.id===id && channel.items.length) {
                const post=channel.items.find(x=>x.display_name==="Post FX");
                pendingSource=null;
                if (post && keyOf(post)!==keyOf(channel.current)) {
                    assign(io,"routing_channel",post);
                    channel=describe(io,"routing_channel");
                }
            }
        }
        display(0,src,"");
        display(1,channel,id);
        const name=src.current && src.current.display_name;
        const point=channel.current && channel.current.display_name;
        const ready=!!(id && id!=="0" && name && point);
        const label=ready ? name+" / "+point : "Choose a kick source";
        const route=JSON.stringify([id,keyOf(channel.current),label]);
        if (route!==lastRoute) {
            lastRoute=route;
            outlet(4,"routechange");
        }
        status(Date.now()<until?notice:ready?"Kick input   /   "+label:label);
        const parent=Number(new LiveAPI(null,"this_device canonical_parent").id);
        const device=Number(new LiveAPI(null,"this_device").id);
        if (device && parent) outlet(3,["gbroute",parent,device,ready?1:0,encodeURIComponent(label)]);
    } catch (_) { status("Waiting for Live routing"); }
}
function initialize() {
    if (router) router.cancel();
    menus=[null,null];
    lastRoute=lastStatus="";
    pendingSource=null;
    router=new Task(refresh,this);
    router.interval=750;
    router.repeat();
    refresh();
}
function notifydeleted() { if (router) router.cancel(); }
