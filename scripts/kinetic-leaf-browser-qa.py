#!/usr/bin/env python3
"""QA: landscape-first official ChangeGrows leaf, rapid 1-second material wipes."""
from pathlib import Path
import http.server,json,socketserver,threading,time
from PIL import Image,ImageChops
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
VERSION="art-of-change-approved-v13"
manifest=json.loads((ROOT/"assets/leaf-gallery/manifest.json").read_text())
assert manifest["version"]==VERSION
assert manifest["leaf"]=="/assets/changegrows-leaf.svg"
assert manifest["transitionMs"]==230
assert len(manifest["films"])==18
assert manifest["films"][0]["id"]=="first-horizon"
assert all(f["seconds"]==1 for f in manifest["films"])
assert all("foreground" not in f for f in manifest["films"])
folder=ROOT/"assets/leaf-gallery/canonical"
assert len(list(folder.glob("*.webp")))==18
assert not (folder/"01-foreground.webp").exists()
for n in range(1,19):
    with Image.open(folder/f"{n:02d}.webp") as frame:
        assert frame.size==(1030,600)
        assert frame.convert("RGBA").getchannel("A").getextrema()==(0,255)
    assert manifest["films"][n-1]["artwork"]==f"/assets/leaf-gallery/canonical/{n:02d}.webp"
builder=(ROOT/"scripts/build-changegrows-canonical-leaf.py").read_text()
assert "source=13 if number==1" in builder
assert "isolate_person" not in builder
assert "cv2.remap(" not in builder
js=(ROOT/"assets/leaf-gallery/film-player.js").read_text()
css=(ROOT/"assets/leaf-gallery/film-player.css").read_text()
assert VERSION in js
assert "setTimeout(next,1000)" in js
assert ".cg-art-foreground" not in css and "cg-art-foreground" not in js
assert "mask:url('/assets/changegrows-leaf.svg')" in css
assert "230ms" in css and "clip-path" in css
assert "blur(" not in css and "transform:scale" not in css
assert "cg-art-pause" not in js and "cg-art-controls" not in js
assert "margin-bottom" not in css
assert "film-player.js" not in (ROOT/"index.html").read_text()
for location in ("companies","careers","investors"):
    html=(ROOT/location/"index.html").read_text()
    assert html.count("data-living-leaf")==1
    assert f"film-player.js?v={VERSION}" in html
    assert f"film-player.css?v={VERSION}" in html

report=ROOT/"kinetic-leaf-browser-report"
report.mkdir(exist_ok=True)
class Server(socketserver.ThreadingTCPServer):
    allow_reuse_address=True
PORT=18765
def test(browser_type,section,reduced):
    browser=browser_type.launch(headless=True)
    ctx=browser.new_context(
        viewport={"width":390,"height":844} if browser_type.name=="webkit"
            else {"width":1440,"height":900},
        reduced_motion="reduce" if reduced else "no-preference")
    page=ctx.new_page()
    errors=[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.goto(f"http://127.0.0.1:{PORT}/{section}/",
              wait_until="domcontentloaded",timeout=30000)
    host=page.locator("[data-living-leaf]")
    host.scroll_into_view_if_needed()
    page.wait_for_function(
        "document.querySelector('[data-living-leaf]').dataset.artChangeReady==='yes'",
        timeout=20000)
    assert host.get_attribute("data-gallery-count")=="18"
    assert host.get_attribute("data-gallery-scene")=="first-horizon"
    margin=host.evaluate("e=>parseFloat(getComputedStyle(e).marginBottom)")
    assert 24<=margin<=45,(section,margin)
    assert page.locator(".cg-art-foreground,.cg-art-pause,.cg-art-controls").count()==0
    motion_layer=page.locator(".cg-artwork-internal-motion")
    assert motion_layer.count()==1, "Per-scene motion canvas not mounted"
    assert motion_layer.evaluate("e=>getComputedStyle(e).maskImage.includes('changegrows-leaf.svg')")
    assert motion_layer.evaluate("e=>e.width===1030 && e.height===600")
    if reduced:
        assert motion_layer.evaluate("e=>!e.getContext('2d').getImageData(515,300,1,1).data[3]")
    else:
        page.wait_for_function(
            "document.querySelector('[data-living-leaf]').dataset.galleryMotionScene==='first-horizon'",
            timeout=10000)
        first_motion=motion_layer.evaluate("e=>e.toDataURL('image/png')")
        page.wait_for_timeout(160)
        next_motion=motion_layer.evaluate("e=>e.toDataURL('image/png')")
        assert first_motion!=next_motion, "Artwork details must move between frames"
    art=page.locator(".cg-art-image.is-active")
    assert art.count()==1
    assert art.evaluate("e=>e.complete && e.naturalWidth===1030")
    assert art.evaluate("e=>getComputedStyle(e).maskImage.includes('changegrows-leaf.svg')")
    assert host.evaluate(
        "e=>Math.abs(e.getBoundingClientRect().width/e.getBoundingClientRect().height-1030/600)<.04")
    heading=page.locator("#companies > h2,main .hero h1").first
    assert heading.count()==1
    gap=heading.bounding_box()["y"] - (art.bounding_box()["y"]+art.bounding_box()["height"])
    assert gap>=8,(section,gap)
    page.screenshot(path=str(report/f"{section}-{browser_type.name}-{'reduced' if reduced else 'normal'}.png"))
    t0=time.monotonic()
    if reduced:
        page.wait_for_timeout(1550)
        assert host.get_attribute("data-gallery-scene")=="first-horizon"
    else:
        page.wait_for_function(
            "document.querySelector('[data-living-leaf]').dataset.galleryScene!=='first-horizon'",
            timeout=4000)
        elapsed=time.monotonic()-t0
        assert 0.1<=elapsed<=2.4,(section,elapsed)
        first_new=host.get_attribute("data-gallery-scene")
        start=time.monotonic()
        page.wait_for_function(
            "(last)=>document.querySelector('[data-living-leaf]').dataset.galleryScene!==last",
            arg=first_new,timeout=4000)
        interval=time.monotonic()-start
        assert 0.65<=interval<=1.8,(section,interval)
        assert page.locator(".cg-art-image.is-active").count()==1
        assert host.get_attribute("data-art-asset-error") is None
    assert not errors,errors
    print("PASS",section,browser_type.name,reduced,flush=True)
    ctx.close();browser.close()

if __name__=="__main__":
    server=Server(("127.0.0.1",PORT),
        lambda *a,**kw:http.server.SimpleHTTPRequestHandler(
            *a,directory=str(ROOT),**kw))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    try:
        with sync_playwright() as p:
            for section in ("companies","careers","investors"):
                test(p.chromium,section,False)
                test(p.webkit,section,False)
                test(p.chromium,section,True)
    finally: server.shutdown()
