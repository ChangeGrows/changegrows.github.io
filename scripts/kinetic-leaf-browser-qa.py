#!/usr/bin/env python3
"""Browser-regression QA for ChangeGrows Living Gradients on the three corporate pages."""
from pathlib import Path
import http.server, socketserver, threading
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
REPORT=ROOT/"kinetic-leaf-browser-report"
REPORT.mkdir(exist_ok=True)
PORT=18765
SECTIONS=("companies","careers","investors")
js=(ROOT/"assets/living-gradient.js").read_text()
css=(ROOT/"assets/living-gradient.css").read_text()
leaf=(ROOT/"assets/changegrows-leaf.svg").read_text()
assert "viewBox=\"110 360 1030 600\"" in leaf
assert "const DURATION = 1000" in js
assert "palette.length" in js and "localStorage" in js and "toLab" in js
assert "changegrows-leaf.svg" in css and "filter:none!important" in css
assert "blur(" not in css and "drop-shadow" not in css
for section in SECTIONS:
    html=(ROOT/section/"index.html").read_text()
    assert html.count("data-living-leaf")==1
    assert "living-gradient.js?v=living-gradients-v2" in html
    assert "living-gradient.css?v=living-gradients-v2" in html
    assert "film-player.js" not in html
    assert "artwork-motion.js" not in html

class Server(socketserver.ThreadingTCPServer):
    allow_reuse_address=True

def test(browser_type,section,reduced):
    browser=browser_type.launch(headless=True)
    ctx=browser.new_context(
        viewport={"width":390,"height":844} if browser_type.name=="webkit" else {"width":1440,"height":900},
        reduced_motion="reduce" if reduced else "no-preference")
    page=ctx.new_page()
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto(f"http://127.0.0.1:{PORT}/{section}/",wait_until="domcontentloaded",timeout=30000)
    leaf=page.locator("[data-living-leaf]")
    leaf.scroll_into_view_if_needed()
    page.wait_for_function("document.querySelector('[data-living-leaf]').dataset.gradientLeafReady==='yes'",timeout=15000)
    assert leaf.get_attribute("data-gradient-count")=="30"
    assert leaf.get_attribute("data-gradient-duration")=="1000"
    assert leaf.evaluate("e=>Math.abs(e.getBoundingClientRect().width/e.getBoundingClientRect().height-1030/600)<.04")
    assert leaf.evaluate("e=>getComputedStyle(e,'::before').display==='none'")
    stage=leaf.locator(".cg-gradient-stage")
    sheet=leaf.locator(".cg-gradient-sheet")
    assert stage.count()==1 and sheet.count()==1
    assert stage.evaluate("e=>getComputedStyle(e).maskImage.includes('changegrows-leaf.svg')")
    assert stage.evaluate("e=>getComputedStyle(e).filter==='none'")
    assert sheet.evaluate("e=>getComputedStyle(e).filter==='none'")
    assert sheet.evaluate("e=>getComputedStyle(e).backgroundImage.includes('linear-gradient')")
    assert page.locator(".cg-leaf-art-stage,.cg-art-image,.cg-art-motion").count()==0
    y=leaf.bounding_box()["y"]
    color_before=sheet.evaluate("e=>getComputedStyle(e).backgroundImage")
    page.wait_for_timeout(350)
    color_after=sheet.evaluate("e=>getComputedStyle(e).backgroundImage")
    if reduced:
        assert color_before==color_after, (section,"reduced motion changed")
    else:
        assert color_before!=color_after, (section,"gradient did not animate")
    assert abs(leaf.bounding_box()["y"]-y)<1,(section,"leaf moved")
    page.screenshot(path=str(REPORT/f"{section}-{browser_type.name}-{'reduced' if reduced else 'normal'}.png"))
    if section=="companies" and not reduced:
        index_before=int(leaf.get_attribute("data-gradient-index"))
        color_before=sheet.evaluate("e=>getComputedStyle(e).backgroundImage")
        page.goto(f"http://127.0.0.1:{PORT}/careers/",wait_until="domcontentloaded")
        page.wait_for_function("document.querySelector('[data-living-leaf]').dataset.gradientLeafReady==='yes'",timeout=15000)
        other=page.locator("[data-living-leaf]")
        assert other.get_attribute("data-gradient-count")=="30"
        assert int(other.get_attribute("data-gradient-index")) in (index_before,(index_before+1)%30)
        assert other.locator(".cg-gradient-stage").count()==1
    assert not errors,errors
    ctx.close()
    browser.close()
    print("PASS",section,browser_type.name,"reduced" if reduced else "animated",flush=True)

if __name__=="__main__":
    server=Server(("127.0.0.1",PORT),lambda *a,**kw:http.server.SimpleHTTPRequestHandler(*a,directory=str(ROOT),**kw))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    try:
        with sync_playwright() as p:
            for section in SECTIONS:
                test(p.chromium,section,False)
                test(p.webkit,section,False)
                test(p.chromium,section,True)
    finally:
        server.shutdown()
