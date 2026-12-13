#!/usr/bin/env python3
"""QA: official canonical ChangeGrows leaf, 18 approved images, shoes overhang, no pause."""
from pathlib import Path
import http.server
import json
import socketserver
import threading
from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
VERSION = "art-of-change-approved-v12"
manifest = json.loads((ROOT/"assets/leaf-gallery/manifest.json").read_text())
assert manifest["version"] == VERSION
assert manifest["leaf"] == "/assets/changegrows-leaf.svg"
assert len(manifest["films"]) == 18
folder = ROOT/"assets/leaf-gallery/canonical"
assert len(list(folder.glob("*.webp"))) == 19
assert "cv2.remap(" not in (ROOT/"scripts/build-changegrows-canonical-leaf.py").read_text()
assert "factor = min(W/w,H/h)" in (ROOT/"scripts/build-changegrows-canonical-leaf.py").read_text()
for i, film in enumerate(manifest["films"], 1):
    assert film["kind"] == "approved-artwork"
    assert 1.3 <= film["seconds"] <= 1.9
    assert film["artwork"] == f"/assets/leaf-gallery/canonical/{i:02d}.webp"
    with Image.open(folder/f"{i:02d}.webp") as im:
        assert im.size == (1030,600), (i,im.size)
        assert im.getchannel("A").getextrema() == (0,255)
        # This asset must fill every opaque pixel of the original logo, not just
        # carry over the smaller shape of the poster's old leaves.
        if i in (2,4,7,10,12,16):
            image = im.convert("RGBA")
            for xx,yy in ((180,250),(775,190)):
                assert image.getpixel((xx,yy))[3] > 240
with Image.open(folder/"01-foreground.webp") as im:
    assert im.size == (1030,600)
    alpha = im.convert("RGBA").getchannel("A")
    silhouette = Image.open(folder/"01.webp").convert("RGBA").getchannel("A")
    exterior = ImageChops.subtract(alpha,silhouette)
    assert exterior.crop((550,150,930,600)).getbbox(), "Shoe must cross outside the official logo"
assert manifest["films"][0]["foreground"] == "/assets/leaf-gallery/canonical/01-foreground.webp"
assert "film-player.js" not in (ROOT/"index.html").read_text()
css=(ROOT/"assets/leaf-gallery/film-player.css").read_text()
js=(ROOT/"assets/leaf-gallery/film-player.js").read_text()
assert "changegrows-leaf.svg" in css and "aspect-ratio:1030/600!important" in css
assert ".cg-art-foreground" in css and "cg-art-foreground" in js
assert "height:100%" in css and "margin-bottom:clamp" not in css
assert "transition:opacity .72s" in css and "filter:blur(3px)" in css
assert "remove('is-initial')" in js
assert manifest["transitionMs"] == 720
assert "cg-art-pause" not in js and "cg-art-controls" not in js
for page in ("companies","careers","investors"):
    html=(ROOT/page/"index.html").read_text()
    assert html.count("data-living-leaf")==1
    assert "aspect-ratio:1030/600!important" in html
    assert f"film-player.js?v={VERSION}" in html
    assert f"film-player.css?v={VERSION}" in html

report=ROOT/"kinetic-leaf-browser-report"
report.mkdir(exist_ok=True)
class Server(socketserver.ThreadingTCPServer):
    allow_reuse_address=True
port=18765
def test(browser_type,page_name,reduce):
    browser=browser_type.launch(headless=True)
    ctx=browser.new_context(
        viewport={"width":390,"height":844} if browser_type.name=="webkit" else {"width":1440,"height":900},
        reduced_motion="reduce" if reduce else "no-preference"
    )
    page=ctx.new_page()
    errors=[]
    page.on("pageerror",lambda error:errors.append(str(error)))
    page.goto(f"http://127.0.0.1:{port}/{page_name}/",wait_until="domcontentloaded",timeout=30000)
    host=page.locator("[data-living-leaf]")
    host.scroll_into_view_if_needed()
    page.wait_for_function("document.querySelector('[data-living-leaf]').dataset.artChangeReady==='yes'",timeout=20000)
    assert host.get_attribute("data-gallery-count")=="18"
    assert host.get_attribute("data-gallery-title")=="Human Nature"
    margin=host.evaluate("e=>parseFloat(getComputedStyle(e).marginBottom)")
    assert 24<=margin<=45, f"Unexpected changed leaf/text spacing {page_name}: {margin}"
    assert page.locator(".cg-art-pause,.cg-art-controls").count()==0
    assert page.locator(".cg-art-image.is-active").count()==1
    assert page.locator(".cg-art-image.is-active").evaluate("e=>e.complete && e.naturalWidth===1030")
    assert page.locator(".cg-art-image.is-active").evaluate("e=>getComputedStyle(e).maskImage.includes('changegrows-leaf.svg')")
    assert page.locator(".cg-art-foreground.is-active").count()==1
    assert page.locator(".cg-art-foreground.is-active").evaluate("e=>e.complete && e.naturalHeight===600")
    assert host.evaluate("e=>Math.abs(e.getBoundingClientRect().width/e.getBoundingClientRect().height-1030/600)<.035")
    gap=page.evaluate("""() => {
        const art=document.querySelector('.cg-art-foreground.is-active');
        const heading=document.querySelector('#companies > h2')||document.querySelector('main .hero h1');
        return heading.getBoundingClientRect().top - art.getBoundingClientRect().bottom;
    }""")
    assert gap>=8,(page_name,gap)
    page.wait_for_timeout(350)
    page.screenshot(path=str(report/f"{page_name}-{browser_type.name}-{'reduced' if reduce else 'normal'}.png"))
    old=host.get_attribute("data-gallery-scene")
    if reduce:
        page.wait_for_timeout(2900)
        assert host.get_attribute("data-gallery-scene")==old
    else:
        page.wait_for_function("(old)=>document.querySelector('[data-living-leaf]').dataset.galleryScene!==old",arg=old,timeout=14000)
        assert host.get_attribute("data-art-asset-error") is None
    assert not errors,errors
    print("PASS",page_name,browser_type.name,"reduced" if reduce else "normal",flush=True)
    ctx.close();browser.close()

if __name__=="__main__":
    server=Server(("127.0.0.1",port),lambda *a,**kw:http.server.SimpleHTTPRequestHandler(*a,directory=str(ROOT),**kw))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    try:
        with sync_playwright() as p:
            for name in ("companies","careers","investors"):
                test(p.chromium,name,False)
                test(p.webkit,name,False)
                test(p.chromium,name,True)
    finally:
        server.shutdown()
