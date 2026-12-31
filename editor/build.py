"""Build both versions from the gesture engine, replacing its test controls."""
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(ROOT))
from sequencer.build import graph as engine, export


def floating_panel(dial):
    # A locked subpatch exposes only the canvas. Its control objects stay hidden.
    def hidden(key, cls, x, y, ins, outs, **extra):
        return dict(id=key, maxclass=cls, patching_rect=[x,y,100,22], hidden=1,
                    numinlets=ins, numoutlets=outs, **extra)

    items = [
        hidden("input", "inlet", 10, 735, 0, 1, index=1),
        hidden("route", "newobj", 10, 770, 1, 2, text="route expand"),
        hidden("flags", "message", 140, 770, 2, 1,
               text="window flags float grow close, window exec"),
        hidden("window", "newobj", 140, 810, 1, 2, text="thispatcher"),
        hidden("start", "message", 260, 770, 2, 1, text="expanded"),
        dict(dial, id="canvas", presentation=0, patching_rect=[0,0,900,700]),
        hidden("changes", "outlet", 400, 770, 1, 0, index=1),
        hidden("selection", "outlet", 520, 770, 1, 0, index=2)]
    connections = [("input",0,"route"), ("route",1,"canvas"), ("route",0,"flags"),
                   ("flags",0,"window"), ("route",0,"start"), ("start",0,"canvas"),
                   ("canvas",0,"changes"), ("canvas",1,"selection")]
    return dict(fileversion=1, rect=[120,90,900,700], title="GB Radial",
                toolbarvisible=0, enablehscroll=0, enablevscroll=0, openinpresentation=0,
                boxes=[dict(box=b) for b in items],
                lines=[dict(patchline=dict(source=[a,i], destination=[b,0]))
                       for a,i,b in connections])


def graph(trace=False):
    result = engine(trace)
    patch = result["patcher"]
    obsolete = {"label", "display", "info"} | {
        name + suffix for name in ("down", "up", "reset") for suffix in ("", "Bang", "Cmd")}
    boxes = {b["box"]["id"]: b["box"] for b in patch["boxes"] if b["box"]["id"] not in obsolete}
    lines = [e for e in patch["lines"] if all(e["patchline"][k][0] in boxes
                                              for k in ("source", "destination"))]
    # Voice identity in the lookup row now determines whether to retrigger.
    # Preserve the independent release path on stop, rewind and cycle wrap.
    lines = [e for e in lines if e["patchline"]["source"] != ["publish",2]]
    boxes["publish"].update(text="t l b", numoutlets=2)
    boxes["held"]["text"] = "i -1"
    boxes["active"]["text"] = "sel -1"
    boxes["clear"]["text"] = "-1"
    patch["devicewidth"] = 526
    boxes["Enable"]["presentation_rect"] = [481, 38, 23, 23]
    boxes["EnableTitle"]["presentation_rect"] = [470, 12, 54, 20]
    boxes["editor"].update(text="v8 gb_radial_engine.js", patching_rect=[930,285,178,22])
    boxes["dial"] = dict(id="dial", maxclass="v8ui", filename="gb_radial_ui.js",
                         textfile=dict(filename="gb_radial_ui.js", flags=0, embed=0, autowatch=0),
                         numinlets=1, numoutlets=2, outlettype=["",""], parameter_enable=0,
                         patching_rect=[800,510,460,160], presentation=1,
                         presentation_rect=[4,3,460,160])

    def wire(src, dest, outlet=0):
        lines.append(dict(patchline=dict(source=[src,outlet], destination=[dest,0])))

    boxes["popup"] = dict(id="popup", maxclass="newobj", text="p Radial",
                          numinlets=1, numoutlets=2, patching_rect=[900,740,110,22],
                          patcher=floating_panel(boxes["dial"]))
    for key, cls, text, x, y, ins, outs in [
            ("expand","message","Expand",760,705,2,1),
            ("openOrder","newobj","t b b",760,740,1,2),
            ("openMsg","message","open",700,780,2,1),
            ("openPanel","newobj","pcontrol",700,820,1,1),
            ("resizeMsg","message","expand",810,820,2,1)]:
        boxes[key] = dict(id=key, maxclass=cls, text=text, patching_rect=[x,y,76,22],
                          numinlets=ins, numoutlets=outs)
    boxes["expand"].update(presentation=1, presentation_rect=[469,82,54,23])
    wire("expand", "openOrder")
    wire("openOrder", "openMsg", 1)
    wire("openMsg", "openPanel")
    wire("openPanel", "popup")
    wire("openOrder", "resizeMsg")
    wire("resizeMsg", "popup")
    wire("editor", "popup", 3)
    wire("popup", "editor")
    wire("dial", "popup", 1)
    wire("popup", "dial", 1)
    wire("dial", "editor")
    wire("editor", "dial", 3)
    # Tap transport independently of the enabled gate. Drop intermediate UI frames.
    for i, (key, text, src, index) in enumerate([
            ("limit", "qlim 33", "sync", 6), ("phase", "prepend playhead", "limit", 0),
            ("playing", "change -1", "sync", 0), ("low", "deferlow", "playing", 0),
            ("status", "prepend running", "low", 0)]):
        boxes[key] = dict(id=key, maxclass="newobj", text=text, numinlets=2 if key=="limit" else 1,
                          numoutlets=3 if key=="playing" else 1,
                          patching_rect=[120+i*132, 900, 124, 22])
        wire(src, key, index)
    wire("phase", "dial")
    wire("status", "dial")
    wire("phase", "popup")
    wire("status", "popup")
    for e in lines:
        line = e["patchline"]
        if line["source"][0] == "sync":
            line["order"] = int(line["destination"][0] in ("limit", "playing"))
    patch.update(boxes=[dict(box=b) for b in boxes.values()], lines=lines)
    return result


def scripts():
    model = (ROOT/"model/groove.js").read_text().replace('"use strict";', '')
    example = (ROOT/"model/example.json").read_text()
    shared = (model + "\nvar example = " + example.strip() + ";\n"
              + (HERE/"sequence.js").read_text())
    return {"gb_radial_engine.js": shared + (HERE/"engine.js").read_text(),
            "gb_radial_ui.js": shared + (HERE/"dial.js").read_text() + (HERE/"view.js").read_text()}


if __name__ == "__main__":
    for name, script in scripts().items():
        (HERE/name).write_text(script, encoding="utf-8")
    for trace in (False, True):
        export(HERE/("GB Radial Lab" if trace else "GB Radial"), graph(trace))
