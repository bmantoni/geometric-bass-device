"""Build a lab transmitter, an audio harness and the same receiver in GB Radial."""
from pathlib import Path
import sys

HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(HERE.parent))
from analyzer.build import graph, export
from editor.build import graph as composer
from prototype.build import export as midi_export


def add(p,key,text,x,y,ins=1,outs=1,cls="newobj",**attrs):
    b=dict(id=key,maxclass=cls,numinlets=ins,numoutlets=outs,
           patching_rect=[x,y,max(55,7*len(text)+10),22],**attrs)
    if text:
        b["text"]=text
    p["boxes"].append(dict(box=b))


def wire(p,a,b,i=0,j=0):
    p["lines"].append(dict(patchline=dict(source=[a,i],destination=[b,j])))


def transmitter():
    result=graph()
    p=result["patcher"]
    p["devicewidth"]=530
    add(p,"memory","buffer~ ---gbring 4000 2",650,350,1,2)
    add(p,"capture","record~ ---gbring 2 @loop 1",650,390,4,1)
    wire(p,"tx","memory",2)
    wire(p,"tx","capture",3)
    add(p,"sync","snapshot~ 40",650,430,2)
    add(p,"low","deferlow",650,470)
    # A named buffer can retain its creation rate across a Live driver change.
    # Query the active DSP graph before consuming each deferred write position.
    add(p,"poll","t f b",380,475,1,2)
    add(p,"dsp","dspstate~",380,515,1,4)
    add(p,"sr","prepend dsprate",380,555)
    wire(p,"poll","dsp",1)
    wire(p,"dsp","sr",1)
    wire(p,"sr","tx")
    add(p,"position","prepend position",650,510)
    add(p,"tx","v8 gb_transmit.js",650,550,1,4)
    add(p,"send","s gb.m2.frames.v1",650,590,1,0)
    add(p,"frame","Waiting for input",650,630,1,0,"comment",presentation=1,
        presentation_rect=[357,15,164,115])
    wire(p,"inputs","capture")
    wire(p,"inputs","capture",2,1)
    for a,b in [("capture","sync"),("sync","low"),
                ("low","poll"),("poll","position"),("position","tx"),("init","tx"),("tx","send")]:
        wire(p,a,b)
    wire(p,"tx","frame",1)
    return result


def receiver(midi=False, trace=False):
    if midi:
        result=composer(trace)
        p=result["patcher"]
        wire(p,"live","linkInit")
        x=528
    else:
        result=graph()
        p=result["patcher"]
        p.update(boxes=[],lines=[],parameters={})
        add(p,"in","plugin~",30,30,2,2)
        add(p,"out","plugout~",30,130,2,2)
        for i in range(2):
            wire(p,"in","out",i,i)
        add(p,"live","live.thisdevice",150,30,1,3)
        wire(p,"live","linkInit")
        x=0
    p["devicewidth"]=x+235
    add(p,"linkInit","initialize",380,980,2,1,"message")
    add(p,"linkBus","r gb.m2.frames.v1",500,980,0,1)
    add(p,"linkLow","deferlow",500,1020)
    add(p,"linkRx","v8 gb_receive.js",500,1060)
    add(p,"linkTitle","GB   /   BEAT LINK LAB",800,1000,1,0,"comment",
        presentation=1,presentation_rect=[x+8,12,215,22])
    add(p,"linkDisplay","Waiting",800,1040,1,0,"comment",
        presentation=1,presentation_rect=[x+8,40,213,54])
    add(p,"linkInspect","",700,980,1,2,"live.numbox",varname="LinkReport",
        parameter_enable=1,presentation=1,presentation_rect=[x+10,108,40,22],
        saved_attribute_attributes={"valueof":dict(parameter_longname="LinkReport",
            parameter_shortname="LinkReport",parameter_type=1,parameter_mmin=0,
            parameter_mmax=1,parameter_initial_enable=1,parameter_initial=[0])})
    p["parameters"]["linkInspect"]=["LinkReport","LinkReport",0]
    add(p,"linkCmd","prepend inspect",700,1020)
    for a,b in [("linkBus","linkLow"),("linkLow","linkRx"),("linkInit","linkRx"),
                ("linkInspect","linkCmd"),("linkCmd","linkRx"),("linkRx","linkDisplay")]:
        wire(p,a,b)
    return result


if __name__=="__main__":
    export(HERE/"GB Beat Sender",transmitter())
    export(HERE/"GB Beat Monitor",receiver())
    midi_export(HERE/"GB Radial Link",receiver(True))
