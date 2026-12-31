"""Assemble the M1 Max device using the verified M0 transport and MPE output."""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(ROOT))
from prototype.build import build, export


def bundle():
    model = (ROOT / "model/groove.js").read_text()
    example = (ROOT / "model/example.json").read_text()
    adapter = (HERE / "adapter.js").read_text()
    return model.replace('"use strict";', '') + "\nvar example = " + example.strip() + ";\n" + adapter


def graph(trace=False):
    result = build(True, trace)
    patch = result["patcher"]
    keep = set("""Enable EnableTitle sync pos run flags both choose distinct transition
        offFirst rest new pitch savePitch held active release clear on off center neutral
        delta bytes lo hi pair bend stream out tap osc udp""".split())
    boxes = {item["box"]["id"]: item["box"] for item in patch["boxes"]
             if item["box"]["id"] in keep}
    edges = [item for item in patch["lines"] if all(
        item["patchline"][side][0] in keep for side in ("source", "destination"))]

    def box(key, text, x, y, ins=1, outs=1, cls="newobj", show=None, **attrs):
        obj = dict(id=key, text=text, maxclass=cls, numinlets=ins, numoutlets=outs,
                   patching_rect=[x, y, max(56, 7 * len(text) + 14), 22], **attrs)
        if show:
            obj.update(presentation=1, presentation_rect=show)
        boxes[key] = obj
        return obj

    def wire(a, b, out=0, inlet=0):
        edges.append(dict(patchline=dict(source=[a,out], destination=[b,inlet])))

    patch["parameters"] = {"Enable":["Enable","Enable",0], "state":["Groove","Groove",0]}
    patch["devicewidth"] = 332
    patch["rect"] = [60,60,1350,1060]
    boxes["Enable"]["presentation_rect"] = [276,45,23,23]
    boxes["EnableTitle"]["presentation_rect"] = [265,15,56,20]
    box("label","GEOMETRIC BASS    /    M1",10,10,1,0,"comment",[10,12,224,21])
    box("display","Slide note 36",810,52,1,0,"comment",[10,45,118,21])
    for name, label, action, x in (("down","-1","transpose -1",130),
                                   ("up","+1","transpose 1",172),
                                   ("reset","Reset","resetgroove",214)):
        box(name,label,600+x,100,2,1,"message",[x,45,38 if x<214 else 52,22])
        box(name+"Bang","t b",600+2*x,140)
        box(name+"Cmd",action,600+3*x,180,2,1,"message")
        wire(name,name+"Bang")
        wire(name+"Bang",name+"Cmd")
        wire(name+"Cmd","editor")
    box("info","Edit the second gesture   /   MPE ±48 st",840,10,1,0,"comment",[10,87,306,22])
    box("editor","v8 gb_m1.js",930,285,1,4)
    box("live","live.thisdevice",600,10,1,3)
    box("init","t b b",600,50,1,2)
    box("default","initialize",600,90,2,1,"message")
    wire("live","init")
    wire("init","state",1)
    wire("init","default")
    wire("default","editor")
    # Enable parameter storage as an object attribute at creation. Adding
    # @parameter_enable in the text initialized an automatable float in Live.
    box("state","pattr gbstate",860,365,1,3, restore=["empty"],
        saved_object_attributes={"parameter_enable":1, "parameter_mappable":0, "thru":2},
        varname="gbstate", saved_attribute_attributes={"valueof":{
            "parameter_longname":"Groove", "parameter_shortname":"Groove",
            "parameter_type":3, "parameter_invisible":1}})
    box("restore","prepend restore",1000,410)
    wire("editor","state",2)
    wire("state","restore")
    wire("restore","editor")
    wire("editor","display",3)
    # Bank update is one native message. Clear the previous gate and tick
    # cache, then set offset and divisor before accepting the next PPQ.
    box("publish","t l b b",720,315,1,3)
    box("plan","unpack i i",610,345,1,2)
    box("invalidate","set -2",730,360,2,1,"message")
    box("idle","0 0 0 8192",35,330,2,1,"message")
    box("address","expr (int($f1 * 960.) % ($i2 + ($i2 == 0))) + $i3",300,220,3)
    box("lookup","coll @embed 0",185,300,1,4)
    box("row","unpack i i i i",190,360,1,4)
    wire("editor","lookup")
    wire("editor","publish",1)
    wire("publish","idle",2)
    wire("publish","invalidate",1)
    wire("invalidate","distinct")
    wire("publish","plan")
    wire("plan","address",1,2)
    wire("plan","address",0,1)
    # A gesture can fill an entire loop. Force a transition at wrap even
    # when the old and new voice IDs match. Also reset on a backward seek.
    box("times","t f f f",500,80,1,3)
    box("cycle","expr int($f1 * 960.) / ($i2 + ($i2 == 0))",550,125,2)
    box("cycleChange","change",560,165,1,3)
    box("rewind","t f f",850,700,1,2)
    box("earlier","< 0.",850,750,2)
    box("back","sel 1",850,790,1,2)
    box("cut","t b b",40,245,1,2)
    wire("pos","times")
    wire("times","address")
    wire("times","cycle",1)
    wire("plan","cycle",0,1)
    wire("cycle","cycleChange")
    wire("cycleChange","cut")
    wire("times","rewind",2)
    wire("rewind","earlier",1)
    wire("rewind","earlier",0,1)
    wire("earlier","back")
    wire("back","cut")
    wire("cut","idle",1)
    wire("cut","invalidate")
    wire("address","distinct")
    wire("distinct","lookup")
    box("playChange","change -1",30,145,1,3)
    box("stopped","sel 0",30,185,1,2)
    wire("both","playChange")
    wire("playChange","stopped")
    wire("stopped","cut")
    wire("idle","row")
    wire("lookup","row")
    # Right-to-left unpack sets the cold inlets before the attack.
    box("rowOrder","t b i",200,408,1,2)
    box("rowBend","i 8192",15,600,2)
    wire("row","rowBend",3,1)
    wire("row","pitch",1,1)
    wire("row","rowOrder")
    wire("rowOrder","transition",1)
    wire("rowOrder","rowBend")
    wire("rowBend","delta")
    box("attack","pack i i",300,605,2)
    wire("row","attack",2,1)
    edges[:] = [e for e in edges if e["patchline"]["destination"][0] != "on"]
    boxes["on"].update(text="145 $1 $2",patching_rect=[300,645,90,22])
    wire("savePitch","attack")
    wire("attack","on")
    # Give stop and plan publication a deterministic order.
    for src, dests in {"both":["playChange","choose"], "plan":["cycle","address"]}.items():
        for edge in edges:
            line = edge["patchline"]
            if line["source"] == [src,0]:
                line["order"] = dests.index(line["destination"][0])
    patch["boxes"] = [{"box": b} for b in boxes.values()]
    patch["lines"] = edges
    return result


if __name__ == "__main__":
    (HERE / "gb_m1.js").write_text(bundle(), encoding="utf-8")
    for trace in (False,True):
        export(HERE / ("GB Gesture Lab" if trace else "GB Gestures"), graph(trace))
