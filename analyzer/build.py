"""Four-input M2 routing probe. Pass through only the main stereo pair."""
import json
import struct
from pathlib import Path

HERE = Path(__file__).resolve().parent


def graph():
    boxes, lines, params = [], [], {}

    def box(key, text, x, y, ins=1, outs=1, cls="newobj", show=None, **extra):
        obj = dict(id=key, maxclass=cls, numinlets=ins, numoutlets=outs,
                   patching_rect=[x,y,max(65,len(text)*7+12),22], **extra)
        if text:
            obj["text"] = text
        if show:
            obj.update(presentation=1, presentation_rect=show)
        boxes.append({"box":obj})

    def wire(a,b,i=0,j=0):
        lines.append(dict(patchline=dict(source=[a,i],destination=[b,j])))

    box("inputs","plugin~ 1 2 3 4",30,40,4,4,outlettype=["signal"]*4)
    box("outputs","plugout~ 1 2",30,430,2,2,outlettype=["signal"]*2)
    box("disk","sfrecord~ 4",200,430,4,1)
    for i in range(4):
        if i<2:
            wire("inputs","outputs",i,i)
        wire("inputs","disk",i,i)
        box("meter"+str(i),"",40+i*80,340,1,1,"meter~",
            [14+(i//2)*169,51+15*(i%2),153,10])
        wire("inputs","meter"+str(i),i)
    box("title","GB   /   INPUT LAB      •      ALIGNMENT UNVERIFIED",20,490,1,0,"comment",[10,6,340,20])
    for i,label in enumerate(["BASS    1 + 2","KICK    3 + 4"]):
        box("label"+str(i),label,20+i*160,525,1,0,"comment",[10+169*i,28,150,20])
    box("api","v8 gb_input_lab.js",420,280,1,2)
    box("ready","live.thisdevice",420,30,1,3)
    box("init","initialize",420,67,2,1,"message")
    wire("ready","init")
    wire("init","api")
    wire("api","disk")
    box("status","Idle",380,430,1,0,"comment",[10,135,340,22])
    wire("api","status",1)
    for i,(name,high) in enumerate([("Inspect",1),("Capture",1),("Source",128),("Tap",128)]):
        x=12+84*i
        attr=dict(parameter_longname=name,parameter_shortname=name,
                  parameter_type=1,parameter_mmin=0,parameter_mmax=high,
                  parameter_initial_enable=1,parameter_initial=[0])
        box(name+"Title",name,450+i*125,110,1,0,"comment",[x,84,76,20])
        box(name,"",450+i*125,140,1,2,"live.numbox",[x,105,68,22],
            varname=name,parameter_enable=1,saved_attribute_attributes={"valueof":attr})
        params[name]=[name,name,0]
        box(name+"Cmd","prepend "+name.lower(),450+i*125,190)
        wire(name,name+"Cmd")
        wire(name+"Cmd","api")
    return dict(patcher=dict(fileversion=1,classnamespace="box",latency=0,
            appversion=dict(major=9,minor=1,revision=5,architecture="x64",modernui=1),
            rect=[50,60,1000,600],openinpresentation=1,devicewidth=354,
            boxes=boxes,lines=lines,parameters=params))


def export(path, patch):
    data=json.dumps(patch,indent=2).replace("\n","\r\n").encode()
    path.with_suffix(".maxpat").write_bytes(data+b"\r\n")
    header=b"ampf\x04\0\0\0aaaameta\x04\0\0\0\0\0\0\0ptch"
    path.with_suffix(".amxd").write_bytes(header+struct.pack("<I",len(data)+1)+data+b"\0")


if __name__=="__main__":
    export(HERE/"GB Input Lab",graph())
