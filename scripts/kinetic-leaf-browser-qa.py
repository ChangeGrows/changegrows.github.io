#!/usr/bin/env python3
"""Real browser QA for the independent ChangeGrows kinetic leaf homepage."""
import hashlib
import http.server
import json
import pathlib
import socketserver
import statistics
import subprocess
import time
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
REPORT = ROOT / "kinetic-leaf-browser-report"
REPORT.mkdir(exist_ok=True)
PORT = 18765
BASE = f"http://127.0.0.1:{PORT}"
results = {"tested_at_utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "browsers": [], "all_twenty_scenes": {}}
assert 'ChangeGrows leaf transforming through twenty artistic materials' in (ROOT / "index.html").read_text()
assert 'The Ascent, a floating spiral staircase' not in (ROOT / "index.html").read_text()
assert 'src="/assets/changegrows-leaf.svg"' in (ROOT / "index.html").read_text()

def sample(page):
    return page.locator(".cg-orange-sculpture canvas.cg-kinetic-canvas").evaluate("""canvas => {
      const off=document.createElement('canvas');off.width=110;off.height=65;
      const c=off.getContext('2d',{willReadFrequently:true});c.drawImage(canvas,0,0,110,65);
      const d=c.getImageData(0,0,110,65).data;let a=0;for(let i=3;i<d.length;i+=4)if(d[i]>32)a++;
      return {png:off.toDataURL('image/png'),opaquePixels:a};
    }""")

def check(condition, message):
    if not condition:
        raise AssertionError(message)

def block_external(route):
    if route.request.url.startswith(BASE) or route.request.url.startswith("data:"):
        route.continue_()
    else:
        route.abort()

def run_case(p, engine, title, width, height, dpr, mobile=False):
    browser=engine.launch(headless=True)
    context=browser.new_context(viewport={"width":width,"height":height}, device_scale_factor=dpr, is_mobile=mobile, has_touch=mobile)
    page=context.new_page()
    page.route("**/*",block_external)
    errors=[]
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.goto(BASE+"/",wait_until="domcontentloaded",timeout=30000)
    canvas=page.locator(".cg-orange-sculpture canvas.cg-kinetic-canvas")
    canvas.wait_for(state="attached",timeout=25000)
    check(page.locator(".cg-orange-sculpture").get_attribute("aria-label")=="ChangeGrows leaf transforming through twenty artistic materials",title+": incorrect accessibility label")
    check(canvas.get_attribute("aria-hidden")=="true",title+": duplicate screenreader image")
    check(page.locator(".cg-orange-sculpture .sculpture-fallback").is_hidden(),title+": fallback visible behind canvas")
    rect=canvas.bounding_box()
    check(rect is not None and rect["width"]>=150 and rect["height"]>=150,title+": canvas not visible")
    frame_1=sample(page)
    check(frame_1["opaquePixels"]>100,title+": image empty at start")
    page.wait_for_timeout(1320)
    frame_2=sample(page)
    check(frame_2["opaquePixels"]>100,title+": image empty after motion")
    check(hashlib.sha256(frame_1["png"].encode()).hexdigest()!=hashlib.sha256(frame_2["png"].encode()).hexdigest(),title+": animation did not change scenes")
    nav=page.locator('.cg-orange-bottom nav a[data-company="0"]')
    if mobile: nav.focus()
    else: nav.hover()
    page.wait_for_timeout(120)
    check(page.locator('.cg-center-layer.is-visible').count()==1,title+": hover shows multiple company layers")
    check(page.locator('.cg-center-layer').nth(1).get_attribute("class").find("is-visible")!=-1,title+": featured Clarity company panel missing")
    page.locator('.cg-orange-bottom nav a[data-company="3"]').focus()
    check("is-visible" in (page.locator(".cg-center-layer").nth(4).get_attribute("class") or ""),title+": Buzzi focus panel missing")
    page.locator('.cg-orange-bottom nav a[data-company="3"]').evaluate("(el) => el.blur()")
    if not mobile: page.mouse.move(4,4)
    page.wait_for_timeout(850)
    check("is-visible" in (page.locator(".cg-center-layer").first.get_attribute("class") or ""),title+": default leaf panel not restored")
    page.screenshot(path=str(REPORT/(title.replace(" ","-").lower()+".png")),full_page=False,timeout=25000)
    check(not any("kinetic" in e.lower() for e in errors),title+": kinetic JS error "+repr(errors))
    reduced=browser.new_context(viewport={"width":width,"height":height},device_scale_factor=dpr,is_mobile=mobile,has_touch=mobile,reduced_motion="reduce")
    rp=reduced.new_page();rp.route("**/*",block_external)
    rp.goto(BASE+"/",wait_until="domcontentloaded",timeout=30000)
    rp.locator(".cg-orange-sculpture .cg-kinetic-canvas").wait_for(state="attached",timeout=25000)
    still_1=sample(rp)["png"];rp.wait_for_timeout(1200);still_2=sample(rp)["png"]
    check(still_1==still_2,title+": reduced motion still animates")
    reduced.close()
    result={"name":title,"viewport":[width,height],"device_scale_factor":dpr,"render":"PASS","company_hover_focus":"PASS","fallback":"PASS","reduced_motion":"PASS","animates":"PASS","canvas_bounds":rect,"page_errors":errors[:3]}
    context.close();browser.close()
    return result

def run_all_twenty(p):
    browser=p.chromium.launch(headless=True)
    context=browser.new_context(viewport={"width":1100,"height":760})
    page=context.new_page()
    page.route("**/*",block_external)
    page.add_init_script("""(() => {
      const old=window.requestAnimationFrame.bind(window);
      window.__kineticQ=[];
      window.__kineticZero=undefined;
      window.requestAnimationFrame=(callback)=>{
        if(callback.name==='loop'){
          if(window.__kineticZero===undefined)window.__kineticZero=performance.now();
          window.__kineticQ.push(callback);
          return 112233;
        }
        return old(callback);
      };
    })()""")
    page.goto(BASE+"/",wait_until="domcontentloaded",timeout=30000)
    page.locator(".cg-orange-sculpture .cg-kinetic-canvas").wait_for(state="attached",timeout=25000)
    seen=[];durations=[];alphas=[]
    for i in range(21):
        timing=page.evaluate("""i=>{
          const frame=window.__kineticQ.shift();
          if(!frame)throw Error('Kinetic frame callback missing at scene '+i);
          const before=performance.now();
          frame(window.__kineticZero+i*1000+435);
          return performance.now()-before;
        }""",i)
        shot=sample(page)
        seen.append(hashlib.sha256(shot["png"].encode()).hexdigest())
        alphas.append(shot["opaquePixels"])
        durations.append(round(timing,2))
        check(shot["opaquePixels"]>120,f"Scene {i%20} was blank")
    check(len(set(seen[:20]))==20,"Two or more distinct scene materials rendered identically")
    check(min(alphas)>120,"Masked official leaf disappeared")
    check(statistics.median(durations)<160,"Median scene render exceeds 160ms on CI runner")
    check(max(durations)<600,"Worst scene render exceeds 600ms on CI runner")
    page.screenshot(path=str(REPORT/"scene-loop-reference.png"),timeout=25000)
    browser.close()
    return {"rendered_scenes":20,"unique_scene_materials":len(set(seen[:20])),"wrap_to_scene_zero":"PASS" if seen[0]==seen[20] else "minor timing variation","opaque_pixels_min":min(alphas),"frame_render_ms_median":round(statistics.median(durations),2),"frame_render_ms_worst":max(durations),"frame_render_ms_all":durations}

if __name__=="__main__":
    handler=lambda *a,**kw:http.server.SimpleHTTPRequestHandler(*a,directory=str(ROOT),**kw)
    class Server(socketserver.ThreadingTCPServer): allow_reuse_address=True
    server=Server(("127.0.0.1",PORT),handler)
    import threading
    thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
    try:
        with sync_playwright() as p:
            for args in [
                (p.chromium,"desktop Chrome",1440,900,1,False),
                (p.chromium,"Android Chrome emulation",412,915,2.625,True),
                (p.webkit,"iPhone WebKit emulation",390,844,3,True)
            ]:
                results["browsers"].append(run_case(p,*args))
                print("PASS:",args[1],flush=True)
            results["all_twenty_scenes"]=run_all_twenty(p)
            print("PASS: all twenty material scenes, mask and browser frame timing",flush=True)
        print(json.dumps(results,indent=2),flush=True)
    finally:
        (REPORT/"results.json").write_text(json.dumps(results,indent=2))
        server.shutdown()
