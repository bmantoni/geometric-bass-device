"""Build distributable GeoBass devices using the verified M2 graphs."""
from pathlib import Path
import sys
from zipfile import ZipFile, ZIP_DEFLATED

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(ROOT))
from scope import build as scope
from analyzer.link import add, wire, export, midi_export

BUS = "geobass.scope.v1"


def remove(p, names):
    p["boxes"] = [b for b in p["boxes"] if b["box"]["id"] not in names]
    p["lines"] = [e for e in p["lines"] if all(e["patchline"][k][0] not in names
                  for k in ("source", "destination"))]
    for name in names:
        p["parameters"].pop(name,None)


def composer():
    result = scope.composer(False)
    p = result["patcher"]
    remove(p, {"linkInspect","linkCmd"})
    b = scope.boxes(p)
    b["linkBus"]["text"] = "r "+BUS
    b["linkTitle"].update(text="GeoBass MIDI",fontsize=15.0,fontface=1,
                          presentation_rect=[542,10,205,25])
    b["linkDisplay"].update(text="Waiting for kick",presentation_rect=[542,95,204,58])
    add(p,"paired","Checking analyzer",810,1090,1,0,"comment",
        presentation=1,presentation_rect=[542,39,204,53])
    b["linkRx"].update(text="v8 geobass_receiver.js",numoutlets=3)
    wire(p,"linkRx","paired",2)
    b["editor"]["text"]="v8 geobass_engine.js"
    popup=b["popup"]["patcher"]
    popup["title"]="GeoBass"
    for canvas in (b["dial"],scope.boxes(popup)["canvas"]):
        canvas["filename"]=canvas["textfile"]["filename"]="geobass_ui.js"
    return result


def analyzer():
    result=scope.sender()
    p=result["patcher"]
    lab={"disk","frame"} | {name+suffix for name in ("Inspect","Capture","Source","Tap")
                            for suffix in ("","Title","Cmd")}
    remove(p,lab)
    p["devicewidth"]=398
    b=scope.boxes(p)
    b["send"]["text"]="s "+BUS
    b["api"].update(text="v8 geobass_routes.js",numoutlets=5)
    b["tx"]["text"]="v8 geobass_sender.js"
    b["title"].update(text="GeoBass Analyzer",fontsize=15.0,fontface=1,
                      presentation_rect=[10,5,192,25])
    b["status"].update(text="Checking kick input",presentation_rect=[10,135,378,22])
    add(p,"warning","Input timing / phase unverified",30,530,1,0,"comment",
        presentation=1,presentation_rect=[201,9,192,21],fontsize=11.0)
    # Remove old status wiring. Only the menu manager can update its controls.
    p["lines"]=[e for e in p["lines"] if e["patchline"]["source"][0]!="api"]
    for i,(key,label,x,w) in enumerate([("source","Kick Source",12,217),("tap","Capture Tap",237,149)]):
        px=410+i*190
        add(p,key+"Label",label,px,90,1,0,"comment",presentation=1,
            presentation_rect=[x,31,w,19],fontsize=11.0)
        add(p,key,"",px,125,1,3,"umenu",presentation=1,parameter_enable=0,
            items=["Loading..."],outlettype=["int","",""],presentation_rect=[x,50,w,24])
        add(p,key+"Choice","prepend "+key,px,165)
        wire(p,"api",key,i)
        wire(p,key,key+"Choice")
        wire(p,key+"Choice","api")
        b["label"+str(i)].update(text=["BASS   L / R","KICK   L / R"][i],
                                 presentation_rect=[12+i*190,79,177,19])
        for j in range(2):
            b["meter"+str(i*2+j)]["presentation_rect"]=[12+i*190,100+14*j,177,10]
    wire(p,"api","status",2)
    wire(p,"api","send",3)
    wire(p,"api","tx",4)
    return result


def scripts():
    def read(name):
        return (HERE/name).read_text(encoding="utf-8")
    base=scope.bundle()
    # Lab diagnostics live at the end of the shared receiver source.
    core,marker,_=(ROOT/"analyzer/gb_receive.js").read_text(encoding="utf-8").partition("function inspect(n)")
    if not marker:
        raise ValueError("review receiver diagnostics boundary")
    receive=core+(ROOT/"scope/receive.js").read_text(encoding="utf-8")
    return {
        "MIDI Effects": {
            "geobass_engine.js":base["gb_scope_engine.js"],
            "geobass_ui.js":base["gb_scope_ui.js"].replace("GB  /  RADIAL","GeoBass"),
            "geobass_receiver.js":receive+"\n"+read("pair.js")
        },
        "Audio Effects": {
            "geobass_sender.js":base["gb_scope_send.js"]+"\n"+read("reset.js"),
            "geobass_routes.js":read("routes.js")
        }
    }


def build(dest):
    files=[]
    for category,js in scripts().items():
        folder=dest/category
        folder.mkdir(parents=True,exist_ok=True)
        for name,source in js.items():
            path=folder/name
            path.write_text(source,encoding="utf-8")
            files.append(path)
        midi=category=="MIDI Effects"
        name=folder/("GeoBass MIDI" if midi else "GeoBass Analyzer")
        if midi:
            midi_export(name,composer())
        else:
            export(name,analyzer())
        files.append(name.with_suffix(".amxd"))
    with ZipFile(dest/"GeoBass.zip","w",compression=ZIP_DEFLATED) as package:
        for path in files:
            package.write(path,"Presets/"+path.relative_to(dest).as_posix())
        package.write(HERE/"README.md","README.md")


if __name__=="__main__":
    build(HERE/"dist")
