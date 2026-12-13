#!/usr/bin/env python3
"""Verify the four material studies use the unchanged ChangeGrows SVG mask."""
from pathlib import Path
import http.server,json,socketserver,threading
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
VERSION="material-studio-v1"
manifest=json.loads((ROOT/"assets/leaf-gallery/manifest.json").read_text())
assert manifest["leaf"]=="/assets/changegrows-leaf.svg"
assert len(manifest["films"])==18  # approved artwork remains preserved in Git
assert manifest["films"][0]["id"]=="first-horizon"
folder=ROOT/"assets/leaf-gallery/canonical"
assert len(list(folder.glob("*.webp")))==18
for i in range(1,19):
    with Image.open(folder/f"{i:02d}.webp") as artwork:
        assert artwork.size==(1030,600)
    assert manifest["films"][i-1]["artwork"]==f"/assets/leaf-gallery/canonical/{i:02d}.webp"

js=(ROOT/"assets/leaf-gallery/material-studio.js").read_text()
css=(ROOT/"assets/leaf-gallery/material-studio.css").read_text()
assert "duration=1000" in js and "blendMs=460" in js
assert "refractive-glass" in js and "pigment-flow" in js and "folded-paper" in js
assert "changegrows-leaf.svg" in js and css
assert "mask:url('/assets/changegrows-leaf.svg')" in css
assert not any(mark in js for mark in ("cg-art-controls","cg-art-pause","transform:scale"))
assert "margin-bottom" not in css
assert "material-studio.js" not in (ROOT/"index.html").read_text()
for section in ("companies","careers","investors"):
    html=(ROOT/section/"index.html").read_text()
    assert html.count("data-living-leaf")==1
    assert f"material-studio.js?v={VERSION}" in html
    assert f"material-studio.css?v={VERSION}" in html
    assert "film-player.js" not in html and "artwork-motion.js" not in html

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
    assert leaf.get_attribute("data-gallery-count")=="4"
    assert leaf.evaluate("e=>Math.abs(e.getBoundingClientRect().width/e.getBoundingClientRect().height-1030/600)<.04")
    canvas=page.locator(".cg-material-studio")
    assert canvas.count()==1
    assert canvas.evaluate("e=>e.width===1030 && e.height===600")
    assert canvas.evaluate("e=>getComputedStyle(e).maskImage.includes('changegrows-leaf.svg')")
    assert page.locator(".cg-art-image,.cg-art-motion,.cg-art-controls").count()==0
    page.wait_for_function(
        "()=>document.querySelector('.cg-material-studio').getContext('2d').getImageData(520,300,1,1).data[3]===255",
        timeout=5000)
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
        assert next_scene in ("refractive-glass","pigment-flow","folded-paper","liquid-chrome")
        page.wait_for_function(
            "(previous)=>document.querySelector('[data-living-leaf]').dataset.galleryScene!==previous",
            arg=next_scene,timeout=4000)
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
