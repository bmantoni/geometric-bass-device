"""Build both versions from the gesture engine, replacing its test controls."""
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(ROOT))
from sequencer.build import graph as engine, export


def graph(trace=False):
    result = engine(trace)
    patch = result["patcher"]
    obsolete = {"label", "display", "info"} | {
        name + suffix for name in ("down", "up", "reset") for suffix in ("", "Bang", "Cmd")}
    boxes = {b["box"]["id"]: b["box"] for b in patch["boxes"] if b["box"]["id"] not in obsolete}
    lines = [e for e in patch["lines"] if all(e["patchline"][k][0] in boxes
                                              for k in ("source", "destination"))]
    patch["devicewidth"] = 526
    boxes["Enable"]["presentation_rect"] = [481, 38, 23, 23]
    boxes["EnableTitle"]["presentation_rect"] = [470, 12, 54, 20]
    boxes["editor"].update(text="v8 gb_radial_engine.js", patching_rect=[930,285,178,22])
    boxes["dial"] = dict(id="dial", maxclass="v8ui", filename="gb_radial_ui.js",
                         textfile=dict(filename="gb_radial_ui.js", flags=0, embed=0, autowatch=0),
                         numinlets=1, numoutlets=1, outlettype=[""], parameter_enable=0,
                         patching_rect=[800,510,460,160], presentation=1,
                         presentation_rect=[4,3,460,160])

    def wire(src, dest, outlet=0):
        lines.append(dict(patchline=dict(source=[src,outlet], destination=[dest,0])))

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
    for e in lines:
        line = e["patchline"]
        if line["source"][0] == "sync":
            line["order"] = int(line["destination"][0] in ("limit", "playing"))
    patch.update(boxes=[dict(box=b) for b in boxes.values()], lines=lines)
    return result


def scripts():
    model = (ROOT/"model/groove.js").read_text().replace('"use strict";', '')
    example = (ROOT/"model/example.json").read_text()
    adapter = (ROOT/"sequencer/adapter.js").read_text()
    shared = model + "\nvar example = " + example.strip() + ";\n"
    return {"gb_radial_engine.js": shared + adapter + """
function displayGroove(text) {
    outlet(3, ["syncgroove", encodeURIComponent(text)]);
}
""", "gb_radial_ui.js": shared + (HERE/"dial.js").read_text() + (HERE/"view.js").read_text()}


if __name__ == "__main__":
    for name, script in scripts().items():
        (HERE/name).write_text(script, encoding="utf-8")
    for trace in (False, True):
        export(HERE/("GB Radial Lab" if trace else "GB Radial"), graph(trace))
