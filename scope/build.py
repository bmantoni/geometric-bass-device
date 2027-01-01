"""Build an isolated pair without changing the M1 or M2 lab exports."""
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(ROOT))
from analyzer.link import transmitter, receiver, add, wire, export, midi_export
from editor.build import scripts

BUS = "gb.scope.v1"


def boxes(p):
    return {b["box"]["id"]: b["box"] for b in p["boxes"]}


def sender():
    result = transmitter()
    p = result["patcher"]
    b = boxes(p)
    b["tx"]["text"] = "v8 gb_scope_send.js"
    b["api"]["text"] = "v8 gb_scope_input.js"
    b["send"]["text"] = "s " + BUS
    b["title"]["text"] = "GB   /   SCOPE IN     •     ANALYZER INPUT"
    add(p, "transport", "plugsync~", 850, 350, 1, 9)
    add(p, "stamp", "pack f f i", 850, 430, 3)
    # Sample PPQ with the write position before the low priority queue.
    for line in p["lines"]:
        edge = line["patchline"]
        if edge["source"][0] == "sync":
            edge["destination"] = ["stamp", 0]
    wire(p, "transport", "stamp", 6, 1)
    wire(p, "transport", "stamp", 0, 2)
    wire(p, "stamp", "low")
    b["poll"]["text"] = "t l b"
    return result


def composer(trace=False):
    result = receiver(True, trace)
    p = result["patcher"]
    b = boxes(p)
    b["linkTitle"]["text"] = "GB   /   SCOPE     •     EXPAND"
    b["linkBus"]["text"] = "r " + BUS
    b["linkRx"].update(text="v8 gb_scope_receive.js", numoutlets=2)
    b["editor"]["text"] = "v8 gb_scope_engine.js"
    panel = b["popup"]["patcher"]
    panel.update(rect=[90, 50, 1020, 790], title="GB   /   Radial + Scope")
    for canvas in (b["dial"], boxes(panel)["canvas"]):
        canvas["filename"] = canvas["textfile"]["filename"] = "gb_scope_ui.js"
    boxes(panel)["canvas"]["patching_rect"] = [0, 0, 1020, 790]
    wire(p, "linkRx", "popup", 1)
    return result


def bundle():
    def read(name):
        return (ROOT/name).read_text(encoding="utf-8")
    base = scripts()
    return {
        "gb_scope_ui.js": base["gb_radial_ui.js"] + "\n" + read("scope/view.js"),
        "gb_scope_engine.js": base["gb_radial_engine.js"],
        "gb_scope_send.js": read("analyzer/gb_transmit.js") + "\n" + read("scope/analysis.js") + "\n" + read("scope/send.js"),
        "gb_scope_input.js": read("analyzer/gb_input_lab.js"),
        "gb_scope_receive.js": read("analyzer/gb_receive.js") + "\n" + read("scope/receive.js")
    }


def build(folder):
    folder.mkdir(exist_ok=True)
    for name, source in bundle().items():
        (folder/name).write_text(source, encoding="utf-8")
    export(folder/"GB Scope In", sender())
    midi_export(folder/"GB Scope", composer())
    midi_export(folder/"GB Scope Lab", composer(True))


if __name__ == "__main__":
    build(HERE/"dist")
