// Read-only inspection. Log timing properties only, once on lab device load.
inlets=1;
outlets=1;
function bang() {
    const api=new LiveAPI(null,"this_device");
    const report={id:api.id,properties:{}};
    for (const path of ["this_device","this_device canonical_parent",
                         "this_device canonical_parent mixer_device","live_set"]) {
        const obj=new LiveAPI(null,path);
        report.properties[path]=String(obj.info).split("\n").filter(s=>/latency|compensat|delay|monitor/i.test(s));
    }
    report.samples=String(api.get("latency_in_samples"));
    report.ms=String(api.get("latency_in_ms"));
    outlet(0,["set","Live reports "+report.samples+" samples"]);
    const file=new File("D:/dev/bass-device/m2-captures/latency-"+Date.now()+".json","write","TEXT");
    if (file.isopen) {
        file.writestring(JSON.stringify(report));
        file.close();
    }
}
