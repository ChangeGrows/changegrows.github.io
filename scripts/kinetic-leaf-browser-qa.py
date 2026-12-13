#!/usr/bin/env python3
"""Browser QA: 18 local illustrations, no pause control, reduced motion and mobile."""
import http.server
import json
import pathlib
import socketserver
import threading
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT=pathlib.Path(__file__).resolve().parent.parent
manifest=json.loads((ROOT/"assets/leaf-gallery/manifest.json").read_text())
assert manifest["version"]=="art-of-change-approved-v8"
assert manifest["transitionMs"]==550
assert len(manifest["films"])==18
assert all(f["seconds"]==2.5 and f["kind"]=="approved-artwork" for f in manifest["films"])
artdir=ROOT/"assets/leaf-gallery/approved"
assert len(list(artdir.glob("*.webp")))==18
for i in range(1,19):
    with Image.open(artdir/f"{i:02d}.webp") as img:
        assert img.format=="WEBP" and img.width>=235 and img.height>=160
        assert img.mode=="RGBA"
assert "A Beautiful Imperfection" in (ROOT/"index.html").read_text()
assert "film-player.js" not in (ROOT/"index.html").read_text()
js=(ROOT/"assets/leaf-gallery/film-player.js").read_text()
css=(ROOT/"assets/leaf-gallery/film-player.css").read_text()
assert ".cg-art-controls" not in js and ".cg-art-pause" not in js
assert "transition:opacity .55s" in css and "mask:none!important" in css
for page in ("companies","careers","investors"):
    html=(ROOT/page/"index.html").read_text()
    assert html.count("data-living-leaf")==1
    assert "film-player.js?v=art-of-change-approved-v8" in html
    assert "aspect-ratio:250/184!important" in html
    assert "film-player.css?v=art-of-change-approved-v8" in html
report=ROOT/"kinetic-leaf-browser-report"
report.mkdir(exist_ok=True)
class Server(socketserver.ThreadingTCPServer):
    allow_reuse_address=True
port=18765
def test(browser_type,page_name,reduce):
    browser=browser_type.launch(headless=True)
    ctx=browser.new_context(viewport={"width":390,"height":844} if browser_type.name=="webkit" else {"width":1440,"height":900},
                            reduced_motion="reduce" if reduce else "no-preference")
    page=ctx.new_page()
    errors=[]
    page.on("pageerror",lambda err: errors.append(str(err)))
    page.goto(f"http://127.0.0.1:{port}/{page_name}/",wait_until="domcontentloaded",timeout=30000)
    host=page.locator("[data-living-leaf]")
    host.scroll_into_view_if_needed()
    page.wait_for_function("document.querySelector('[data-living-leaf]').dataset.artChangeReady==='yes'",timeout=15000)
    assert host.get_attribute("data-gallery-count")=="18"
    assert host.get_attribute("data-gallery-title")=="Human Nature"
    assert page.locator(".cg-art-pause,.cg-art-controls").count()==0,"Pause UI must not exist"
    assert page.locator(".cg-art-image.is-active").count()==1
    assert page.locator(".cg-art-image.is-active").evaluate("e=>e.complete && e.naturalWidth>0")
    # The seated person's shoes extend beyond the logo; they must not overlap the heading.
    gap=page.evaluate("""() => {
        const art=document.querySelector('.cg-art-image.is-active');
        const heading=document.querySelector('#companies > h2') || document.querySelector('main .hero h1');
        return heading.getBoundingClientRect().top - art.getBoundingClientRect().bottom;
    }""")
    assert gap>=12, f"Approved leaf touches the heading on {page_name}: gap={gap:.1f}px"
    assert page.locator(".cg-art-mascot-layer img").count()==0
    assert page.locator(".cg-art-image.is-active").evaluate("e=>getComputedStyle(e).maskImage==='none'")
    page.wait_for_timeout(450)
    page.screenshot(path=str(report/f"{page_name}-{browser_type.name}-{'reduced' if reduce else 'normal'}.png"))
    previous=host.get_attribute("data-gallery-scene")
    if reduce:
        page.wait_for_timeout(2900)
        assert host.get_attribute("data-gallery-scene")==previous
    else:
        page.wait_for_function("(old)=>document.querySelector('[data-living-leaf]').dataset.galleryScene!==old",arg=previous,timeout=12000)
        assert host.get_attribute("data-art-asset-error") is None
    assert not errors,errors
    print("PASS",page_name,browser_type.name,"reduced" if reduce else "normal",flush=True)
    ctx.close()
    browser.close()
if __name__=="__main__":
    server=Server(("127.0.0.1",port),lambda *a,**kw:http.server.SimpleHTTPRequestHandler(*a,directory=str(ROOT),**kw))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    try:
        with sync_playwright() as p:
            for page in ("companies","careers","investors"):
                test(p.chromium,page,False)
                test(p.webkit,page,False)
                test(p.chromium,page,True)
    finally: server.shutdown()
