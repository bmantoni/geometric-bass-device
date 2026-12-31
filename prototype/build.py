"""Build the M0.2 native Max graph. No Python runs inside Live."""
import json
import struct
from pathlib import Path

HERE = Path(__file__).parent
# Quarter-note beats, end exclusive. The second event carries the slide.
NOTES = ((.25, .55), (1.20, 1.92), (3.70, 3.92))
TICKS = 480


def build(mpe=True, trace=False):
    boxes, lines, params = [], [], {}
    channel, span = (2, 48) if mpe else (1, 2)
    status = 143 + channel
    bend = 223 + channel

    def box(key, text, x, y, ins=1, outs=1, cls="newobj", **extra):
        item = dict(id=key, maxclass=cls, numinlets=ins, numoutlets=outs,
                    patching_rect=[x, y, max(50, 7 * len(text) + 15), 22], **extra)
        if text:
            item["text"] = text
        boxes.append({"box": item})

    def wire(a, b, out=0, inlet=0):
        lines.append({"patchline": dict(source=[a, out], destination=[b, inlet])})

    def ui(name, x, low, high, default, kind=1, position=None):
        left, top = position or (x, 8)
        label = name if name != "Bend" else "Bend (st)"
        box(name+"Title", label, left, top, 1, 0, "comment",
            presentation=1, presentation_rect=[x, 12, 80, 20])
        attr = dict(parameter_longname=name, parameter_shortname=name,
                    parameter_type=kind, parameter_mmin=low, parameter_mmax=high,
                    parameter_initial_enable=1, parameter_initial=[default])
        if name == "Bend":
            attr["parameter_unitstyle"] = 1
        if kind == 2:
            attr["parameter_enum"] = ["Off", "On"]
        box(name, "", left, top + 27, 1, 2, "live.toggle" if kind == 2 else "live.numbox",
            varname=name, parameter_enable=1, presentation=1,
            presentation_rect=[x, 38, 24 if kind == 2 else 66, 24],
            saved_attribute_attributes={"valueof": attr})
        params[name] = [name, name, 0]

    ui("Root", 12, 24, 72, 36)
    ui("Bend", 100, -2, 2, 2, 0)
    ui("Enable", 195, 0, 1, 1, 2)
    box("mode", f"GB   /   {'MPE' if mpe else 'Mono'}   /   Ch {channel}   /   +/-{span} st",
        300, 10, 1, 0, "comment", presentation=1, presentation_rect=[12, 82, 252, 22])

    # plugsync~ outputs PPQ before play state. Evaluate the stored position
    # on each transport report. Stop and disable explicitly select silence.
    box("sync", "plugsync~", 310, 55, 1, 9)
    box("pos", "f", 310, 180, 2)
    wire("sync", "pos", 6, 1)
    box("run", "pak 0 0", 205, 95, 2)
    wire("sync", "run")
    wire("Enable", "run", 0, 1)
    box("both", "expr $i1 && $i2", 205, 128, 2)
    box("flags", "unpack i i", 450, 95, 1, 2)
    wire("run", "flags")
    wire("flags", "both", 1, 1)
    wire("flags", "both")
    box("choose", "sel 0 1", 205, 165, 1, 3)
    wire("both", "choose")
    wire("choose", "pos", 1)
    box("stop", "-1", 125, 210, 2, 1, "message")
    wire("choose", "stop")
    box("tick", f"expr int($f1 * {TICKS}.) % {4*TICKS}", 300, 220)
    wire("pos", "tick")
    box("distinct", "change -2", 205, 256, 1, 3)
    wire("tick", "distinct")
    wire("stop", "distinct")
    box("order", "t i i", 205, 294, 1, 2)
    wire("distinct", "order")
    windows = [(round(a*TICKS), round(b*TICKS)) for a,b in NOTES]
    terms = [f"{n}*(($i1 >= {a}) && ($i1 < {b}))"
             for n,(a,b) in enumerate(windows, 1)]
    box("voice", "expr " + " + ".join(terms), 320, 330)
    wire("order", "voice", 1)
    box("transition", "change", 320, 365, 1, 3)
    wire("voice", "transition")
    box("offFirst", "t i b", 320, 404, 1, 2)
    wire("transition", "offFirst")
    box("rest", "sel 0", 320, 446, 1, 2)
    wire("offFirst", "rest")
    box("new", "t b", 320, 485)
    wire("rest", "new", 1)
    box("pitch", "i 36", 320, 525, 2)
    wire("Root", "pitch", 0, 1)
    wire("new", "pitch")
    box("savePitch", "t i i", 320, 565, 1, 2)
    wire("pitch", "savePitch")
    box("held", "i 0", 520, 490, 2)
    wire("savePitch", "held", 1, 1)
    wire("offFirst", "held", 1)
    box("active", "sel 0", 520, 530, 1, 2)
    wire("held", "active")
    box("release", "t b b b i", 520, 570, 1, 4)
    wire("active", "release", 1)
    box("clear", "0", 685, 530, 2, 1, "message")
    wire("release", "clear")
    wire("clear", "held", 0, 1)
    box("on", f"{status} $1 84", 320, 610, 2, 1, "message")
    box("off", f"{status-16} $1 0", 520, 610, 2, 1, "message")
    wire("savePitch", "on")
    wire("release", "off", 3)
    # Explicit reset follows note-off. The ramp also returns to center
    # outside the second window. Round once, then split into MIDI bytes.
    box("center", f"{bend} 0 64", 680, 610, 2, 1, "message")
    wire("release", "center", 1)
    # Reset the change filter before evaluating the resting tick.
    box("neutral", "set 8192", 820, 610, 2, 1, "message")
    wire("release", "neutral", 0)
    wire("neutral", "delta")
    a,b = windows[1]
    box("curve", f"expr (($i1 >= {a}) && ($i1 < {b})) * ($i1 - {a}) / {b-a-1}.",
        12, 680)
    wire("order", "curve")
    box("scale", f"expr int(8192.5 + $f1 * $f2 * 8191. / {span}.)", 12, 720, 2)
    wire("curve", "scale")
    wire("Bend", "scale", 0, 1)
    box("delta", "change 8192", 12, 760, 1, 3)
    wire("scale", "delta")
    box("bytes", "t i i", 12, 800, 1, 2)
    wire("delta", "bytes")
    box("lo", "% 128", 12, 840, 2)
    box("hi", "/ 128", 120, 840, 2)
    wire("bytes", "hi", 1)
    wire("bytes", "lo")
    box("pair", "pack i i", 12, 880, 2)
    wire("lo", "pair")
    wire("hi", "pair", 0, 1)
    box("bend", f"prepend {bend}", 12, 920)
    wire("pair", "bend")
    box("stream", "iter", 420, 935)
    box("out", "midiout", 420, 975, 1, 0)
    wire("stream", "out")
    if trace:
        box("tap", "t l l", 420, 800, 1, 2)
        box("osc", "prepend /gb3", 550, 840)
        box("udp", "udpsend 127.0.0.1 17402", 550, 880, 1, 0)
        wire("tap", "osc", 1)
        wire("osc", "udp")
        wire("tap", "stream")
        if mpe:
            # Lab-only simultaneous reference voice to detect global bends.
            ui("Witness", 290, 0, 1, 0, 2, (860, 380))
            box("testGate", "gate 1 0", 860, 470, 2)
            wire("Witness", "testGate")
            wire("savePitch", "testGate", 0, 1)
            box("testOn", "146 58 72", 860, 510, 2, 1, "message")
            box("testOff", "130 58 0", 860, 550, 2, 1, "message")
            wire("testGate", "testOn")
            box("testOffGate", "gate 1 0", 990, 480, 2)
            box("mark", "1", 970, 340, 2, 1, "message")
            wire("testGate", "mark")
            wire("mark", "testOffGate")
            wire("release", "unmark", 1)
            box("unmark", "0", 1000, 615, 2, 1, "message")
            wire("unmark", "testOffGate")
            wire("release", "testOffGate", 2, 1)
            wire("testOffGate", "testOff")
            wire("testOn", "tap")
            wire("testOff", "tap")
    for source in ("on", "off", "center", "bend"):
        wire(source, "tap" if trace else "stream")
    return dict(patcher=dict(fileversion=1, classnamespace="box", is_mpe=int(mpe),
                appversion=dict(major=9, minor=1, revision=5, architecture="x64", modernui=1),
                rect=[60, 60, 1100, 1020], openinpresentation=1, devicewidth=380 if trace and mpe else 265,
                boxes=boxes, lines=lines, parameters=params))


def export(path, graph):
    data = json.dumps(graph, indent=2).replace("\n", "\r\n").encode() + b"\r\n"
    path.with_suffix(".maxpat").write_bytes(data)
    header = b"ampf\x04\0\0\0mmmmmeta\x04\0\0\0\0\0\0\0ptch"
    path.with_suffix(".amxd").write_bytes(header + struct.pack("<I", len(data)+1) + data + b"\0")


if __name__ == "__main__":
    export(HERE / "Geometric Bass", build())
    for mpe in (True, False):
        export(HERE / ("GB MPE Lab" if mpe else "GB Mono Trace"), build(mpe, True))
