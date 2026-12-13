#!/usr/bin/env python3
"""The Art of Change: verify the 18-scene replacement across Chromium and mobile WebKit."""
import http.server
import json
import pathlib
import socketserver
import threading
from playwright.sync_api import sync_playwright

ROOT=pathlib.Path(__file__).resolve().parent.parent
MANIFEST=json.loads((ROOT/"assets/leaf-gallery/manifest.json").read_text())
FILMS=MANIFEST["films"]
assert MANIFEST["version"]=="art-of-change-v1"
assert len(FILMS)==18 and len({f["id"] for f in FILMS})==18
assert all(f["kind"]=="art" and f["seconds"]==2.5 and len(f["palette"])==4 for f in FILMS)
assert MANIFEST["transitionMs"]==300
assert 'A Beautiful Imperfection' in (ROOT/"index.html").read_text()
assert "film-player.js" not in (ROOT/"index.html").read_text()
for p in ("companies","careers","investors"):
    h=(ROOT/p/"index.html").read_text()
    assert h.count("data-living-leaf")==1
    assert "film-player.js?v=art-of-change-v1" in h
    assert "film-player.css?v=art-of-change-v1" in h
PORT=18765
class Server(socketserver.ThreadingTCPServer):allow_reuse_address=True
def run(browser_type,page_name,reduce):
    browser=browser_type.launch(headless=True)
    ctx=browser.new_context(viewport={"width":390,"height":844} if browser_type.name=="webkit" else {"width":1440,"height":900},reduced_motion="reduce" if reduce else "no-preference")
    pg=ctx.new_page()
    errors=[]
    pg.on("pageerror",lambda e:errors.append(str(e)))
    pg.goto(f"http://127.0.0.1:{PORT}/{page_name}/",wait_until="domcontentloaded",timeout=30000)
    host=pg.locator("[data-living-leaf]")
    host.scroll_into_view_if_needed()
    pg.wait_for_function("document.querySelector('[data-living-leaf]').dataset.artChangeReady==='yes'",timeout=15000)
    assert host.get_attribute("data-gallery-count")=="18"
    assert pg.locator(".cg-art-canvas").count()==1
    assert pg.locator(".cg-art-pause").count()==1
    assert pg.locator(".cg-gallery-layer").count()==0, "Old gallery still mounted"
    assert pg.locator(".cg-art-canvas").evaluate("e=>e.getContext('2d').getImageData(500,300,1,1).data[3]")>0
    if reduce:
        assert pg.locator(".cg-art-pause").get_attribute("aria-pressed")=="true"
    else:
        old=host.get_attribute("data-gallery-scene")
        pg.wait_for_function("(old)=>document.querySelector('[data-living-leaf]').dataset.galleryScene !== old",arg=old,timeout=12000)
        pg.locator(".cg-art-pause").click()
        assert pg.locator(".cg-art-pause").get_attribute("aria-pressed")=="true"
        frozen=host.get_attribute("data-gallery-scene")
        pg.wait_for_timeout(2800)
        assert host.get_attribute("data-gallery-scene")==frozen,"Pause did not hold scene"
    assert not errors,errors
    print(f"PASS {page_name} {browser_type.name} reduced={reduce}")
    ctx.close();browser.close()
if __name__=="__main__":
    server=Server(("127.0.0.1",PORT),lambda *args,**kw:http.server.SimpleHTTPRequestHandler(*args,directory=str(ROOT),**kw))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    try:
        with sync_playwright() as pw:
            for page in ("companies","careers","investors"):
                run(pw.chromium,page,False)
                run(pw.webkit,page,False)
                run(pw.chromium,page,True)
    finally:
        server.shutdown()
