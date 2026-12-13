#!/usr/bin/env python3
"""Verify continuous Art of Change timeline and cinematic transitions on all three pages."""
from pathlib import Path
import http.server,json,socketserver,threading
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
VERSION="art-of-change-approved-v13"
manifest=json.loads((ROOT/"assets/leaf-gallery/manifest.json").read_text())
assert manifest["leaf"]=="/assets/changegrows-leaf.svg"
assert len(manifest["films"])==18  # approved artwork remains preserved in Git
assert manifest["films"][0]["id"]=="first-horizon"
folder=ROOT/"assets/leaf-gallery/canonical"
# Prevent reintroducing blurred fill or wide feathering into the artwork assets.
builder=(ROOT/"scripts/build-changegrows-canonical-leaf.py").read_text()
assert "GaussianBlur" not in builder
assert "ImageFilter.UnsharpMask" in builder
assert "cv2.inpaint(" not in builder and "cv2.INTER_LINEAR" not in builder
assert "distance_transform_edt(invalid,return_indices=True)" in builder
assert "cv2.INTER_NEAREST" in builder
assert "cover=max(W/w,H/h)" in builder
assert "lossless=True,method=6,exact=True" in builder
assert len(list(folder.glob("*.webp")))==18
for i in range(1,19):
    with Image.open(folder/f"{i:02d}.webp") as artwork:
        assert artwork.size==(1030,600)
    assert manifest["films"][i-1]["artwork"]==f"/assets/leaf-gallery/canonical/{i:02d}.webp"

js=(ROOT/"assets/leaf-gallery/film-player.js").read_text()
css=(ROOT/"assets/leaf-gallery/film-player.css").read_text()
assert "localStorage" in js and "timelineKey=" in js and "stateAt(" in js and "STEP=1000" in js
assert VERSION in js
assert "changegrows-leaf.svg" in css
assert "mask-image:url('/assets/changegrows-leaf.svg')" in css
assert css.count("mask-image:url('/assets/changegrows-leaf.svg')")==2
assert "-webkit-mask:none!important;mask:none!important" in css
assert "stage.appendChild(img)" in js
assert "lossless-sharp-originals-20261212" in js
assert "margin-bottom" not in css
living_css=(ROOT/"assets/living-leaf.css").read_text()
assert "filter:blur(30px)" not in living_css and "filter:blur(31px)" not in living_css
assert "filter:drop-shadow(" not in living_css
motion=(ROOT/"assets/leaf-gallery/artwork-motion.js").read_text()
motion_css=(ROOT/"assets/leaf-gallery/artwork-motion.css").read_text()
assert "first-horizon" in motion and "the-next-chapter" in motion
assert "createRadialGradient" not in motion and "createLinearGradient" not in motion
assert "globalAlpha=.52" in motion
assert "lossless-sharp-originals-20261212" in js
assert "-webkit-mask:none!important;mask:none!important" in motion_css
for section in ("companies","careers","investors"):
    html=(ROOT/section/"index.html").read_text()
    assert html.count("data-living-leaf")==1
    assert f"film-player.js?v={VERSION}-single-mask-v4-lossless" in html
    assert f"living-leaf.css?v={VERSION}-crisp-source-v2" in html
    assert f"film-player.css?v={VERSION}-single-mask-v1" in html
    assert f"artwork-motion.js?v={VERSION}-single-mask-v2-no-bloom" in html
    assert "material-studio.js" not in html
    assert "material-studio.css" not in html

REPORT=ROOT/"kinetic-leaf-browser-report"
REPORT.mkdir(exist_ok=True)
PORT=18765
class Server(socketserver.ThreadingTCPServer):
    allow_reuse_address=True

def test(browser_type,section,reduced):
    browser=browser_type.launch(headless=True)
    ctx=browser.new_context(
        viewport={"width":390,"height":844} if browser_type.name=="webkit" else {"width":1440,"height":900},
        reduced_motion="reduce" if reduced else "no-preference")
    page=ctx.new_page()
    errors=[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.goto(f"http://127.0.0.1:{PORT}/{section}/",wait_until="domcontentloaded",timeout=30000)
    leaf=page.locator("[data-living-leaf]")
    leaf.scroll_into_view_if_needed()
    page.wait_for_function(
        "document.querySelector('[data-living-leaf]').dataset.artChangeReady==='yes'",timeout=15000)
    assert leaf.evaluate("e=>getComputedStyle(e.closest('.hero,#companies')).backgroundImage==='none'")
    assert leaf.evaluate("e=>getComputedStyle(e.closest('.hero,#companies')).backgroundColor==='rgb(8, 9, 11)'")
    assert leaf.get_attribute("data-gallery-count")=="18"
    # The shared persistent clock can start on any scene in later browser sessions.
    assert leaf.get_attribute("data-gallery-scene") in [f["id"] for f in manifest["films"]]
    assert leaf.get_attribute("data-gallery-timeline")=="shared-v2"
    assert leaf.evaluate("e=>Math.abs(e.getBoundingClientRect().width/e.getBoundingClientRect().height-1030/600)<.04")
    art=page.locator(".cg-art-image.is-active")
    assert art.count()==1
    assert art.evaluate("e=>e.complete && e.naturalWidth===1030")
    assert art.evaluate("e=>getComputedStyle(e).maskImage==='none'")
    stage=leaf.locator(".cg-leaf-art-stage")
    assert stage.count()==1
    assert stage.evaluate("e=>getComputedStyle(e).maskImage.includes('changegrows-leaf.svg')")
    assert stage.evaluate("e=>getComputedStyle(e).filter==='none'")
    # No blurred halo or soft focus is allowed around the official silhouette.
    assert leaf.evaluate("e=>getComputedStyle(e,'::before').display==='none'")
    assert art.evaluate("e=>getComputedStyle(e).filter==='none'")
    assert art.evaluate("e=>getComputedStyle(e).boxShadow==='none'")
    assert page.locator(".cg-material-studio").count()==0
    overlay=page.locator(".cg-art-motion")
    assert overlay.count()==1
    assert overlay.evaluate("e=>getComputedStyle(e).maskImage==='none'")
    assert overlay.evaluate("e=>getComputedStyle(e).filter==='none'")
    assert overlay.evaluate("e=>getComputedStyle(e).boxShadow==='none'")
    bounds=leaf.bounding_box()
    page.wait_for_timeout(100)
    assert abs(leaf.bounding_box()["y"]-bounds["y"])<1,section
    page.screenshot(path=str(REPORT/f"{section}-{browser_type.name}-{'reduced' if reduced else 'normal'}.png"))
    initial=leaf.get_attribute("data-gallery-scene")
    if reduced:
        page.wait_for_timeout(1150)
        assert leaf.get_attribute("data-gallery-scene")==initial
    else:
        page.wait_for_function(
            "(initial)=>document.querySelector('[data-living-leaf]').dataset.galleryScene!==initial",
            arg=initial,timeout=4000)
        next_scene=leaf.get_attribute("data-gallery-scene")
        assert next_scene in [f["id"] for f in manifest["films"]]
        elapsed=page.evaluate(
            "()=>Date.now()-Number(document.querySelector('[data-living-leaf]').dataset.galleryEpoch)")
        index=int(leaf.get_attribute("data-gallery-index"))
        assert index in (int(elapsed//1000)%18,(int(elapsed//1000)-1)%18),(section,index,elapsed)
        assert leaf.get_attribute("data-gallery-transition") in (
            "iris","prism","ink","diagonal","ripple","cross","curtain","orbit","mosaic","none")
        page.wait_for_function(
            "(previous)=>document.querySelector('[data-living-leaf]').dataset.galleryScene!==previous",
            arg=next_scene,timeout=4000)
    if section=="companies" and not reduced:
        # Navigate to another corporate page in the same browser tab: the
        # session timeline persists, and a reload resumes the correct scene.
        epoch=leaf.get_attribute("data-gallery-epoch")
        page.goto(f"http://127.0.0.1:{PORT}/careers/",wait_until="domcontentloaded")
        page.wait_for_function(
            "document.querySelector('[data-living-leaf]').dataset.artChangeReady==='yes'",timeout=15000)
        other=page.locator("[data-living-leaf]")
        assert other.get_attribute("data-gallery-epoch")==epoch
        assert other.get_attribute("data-gallery-timeline")=="shared-v2"
        idx=int(other.get_attribute("data-gallery-index"))
        elapsed=page.evaluate(
            "()=>Date.now()-Number(document.querySelector('[data-living-leaf]').dataset.galleryEpoch)")
        assert idx in (int(elapsed//1000)%18,(int(elapsed//1000)-1)%18),(idx,elapsed)
    assert not errors,errors
    ctx.close();browser.close()
    print("PASS",section,browser_type.name,"reduced" if reduced else "animated",flush=True)

if __name__=="__main__":
    server=Server(("127.0.0.1",PORT),
        lambda *a,**kw:http.server.SimpleHTTPRequestHandler(*a,directory=str(ROOT),**kw))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    try:
        with sync_playwright() as p:
            for section in ("companies","careers","investors"):
                test(p.chromium,section,False)
                test(p.webkit,section,False)
                test(p.chromium,section,True)
    finally: server.shutdown()
