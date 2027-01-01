"""Temporary differential latency controls for the reference clip Set."""
from link import HERE, add, wire, export


def control(reported):
    p=dict(fileversion=1,classnamespace="box",latency=128 if reported else 0,
           appversion=dict(major=9,minor=1,revision=5,architecture="x64",modernui=1),
           rect=[40,40,650,450],openinpresentation=1,devicewidth=194,
           boxes=[],lines=[],parameters={})
    add(p,"in","plugin~ 1 2",20,20,2,2)
    add(p,"out","plugout~ 1 2",20,170,2,2)
    for ch in range(2):
        key="delay"+str(ch)
        add(p,key,"delay~ 512 128",20+150*ch,90,2)
        wire(p,"in",key,ch)
        wire(p,key,"out",0,ch)
    add(p,"title","GB   /   128 samples",10,210,1,0,"comment",
        presentation=1,presentation_rect=[8,10,178,23])
    add(p,"label","Reported" if reported else "Unreported",10,245,1,0,"comment",
        presentation=1,presentation_rect=[8,38,178,23])
    add(p,"ready","live.thisdevice",350,20,1,3)
    add(p,"defer","deferlow",350,60)
    add(p,"info","v8 gb_latency.js",350,100,1,1)
    add(p,"status","Checking latency",350,160,1,0,"comment",
        presentation=1,presentation_rect=[8,72,178,54])
    wire(p,"ready","defer")
    wire(p,"defer","info")
    wire(p,"info","status")
    return dict(patcher=p)


if __name__=="__main__":
    for flag in (False,True):
        export(HERE/("GB Reported 128" if flag else "GB Plain 128"),control(flag))
