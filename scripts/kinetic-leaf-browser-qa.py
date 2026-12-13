#!/usr/bin/env python3
"""Check real-art-only gallery, original leaf mask, pause control, reduced motion, and browsers."""
import hashlib
import http.server
import json
import pathlib
import socketserver
import threading
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
manifest = json.loads((ROOT / "assets/leaf-gallery/manifest.json").read_text())
films = manifest["films"]
assert manifest["version"] == "art-of-change-illustrated-v5"
assert len(films) == 18
assert len({film["id"] for film in films}) == 18
assert all(film["kind"] == "art" and film["seconds"] == 2.5 for film in films)
assert manifest["transitionMs"] == 700
report = ROOT / "kinetic-leaf-browser-report"
report.mkdir(exist_ok=True)
artdir = ROOT / "assets/leaf-gallery/artworks"
webps = sorted(artdir.glob("*.webp"))
assert len(webps) == 18, f"Only {len(webps)} real artworks; refuse blank/fake launch"
for path in webps:
    with Image.open(path) as image:
        assert image.size == (1030, 600), path
        assert image.getpixel((0, 0))[3] == 0, f"Leaf alpha absent: {path}"
assert len({hashlib.sha256(p.read_bytes()).hexdigest() for p in webps}) == 18
assert 'A Beautiful Imperfection' in (ROOT / "index.html").read_text()
assert "film-player.js" not in (ROOT / "index.html").read_text()

for page in ("companies", "careers", "investors"):
    html = (ROOT / page / "index.html").read_text()
    assert html.count("data-living-leaf") == 1
    assert "film-player.js?v=art-of-change-illustrated-v5" in html
    assert "film-player.css?v=art-of-change-illustrated-v5" in html

class Server(socketserver.ThreadingTCPServer): allow_reuse_address = True
port = 18765
def test(browser_type, page_name, reduce):
    browser = browser_type.launch(headless=True)
    ctx = browser.new_context(
        viewport={"width":390,"height":844} if browser_type.name == "webkit" else {"width":1440,"height":900},
        reduced_motion="reduce" if reduce else "no-preference")
    pg = ctx.new_page()
    errors = []
    pg.on("pageerror", lambda e: errors.append(str(e)))
    pg.goto(f"http://127.0.0.1:{port}/{page_name}/", wait_until="domcontentloaded",timeout=30000)
    host = pg.locator("[data-living-leaf]")
    host.scroll_into_view_if_needed()
    pg.wait_for_function("document.querySelector('[data-living-leaf]').dataset.artChangeReady==='yes'",timeout=15000)
    assert host.get_attribute("data-gallery-count") == "18"
    assert pg.locator(".cg-art-canvas,.cg-gallery-layer").count() == 0
    assert pg.locator(".cg-art-image.is-active").count() == 1
    assert pg.locator(".cg-art-image.is-active").evaluate("e=>e.complete&&e.naturalWidth>0")
    assert pg.locator(".cg-art-pause").count() == 1
    assert pg.locator(".cg-art-pause").evaluate("e=>e.getBoundingClientRect().width<=32"), "Pause button must be discreet"
    assert pg.locator(".cg-art-mascot-layer img").count() == 2
    pg.wait_for_timeout(850) # capture settled full-color art, not the initial CSS crossfade
    pg.screenshot(path=str(report / f"{page_name}-{browser_type.name}-{'reduced' if reduce else 'normal'}.png"),full_page=False)
    if reduce:
        assert pg.locator(".cg-art-pause").get_attribute("aria-pressed") == "true"
        frozen = host.get_attribute("data-gallery-scene")
        pg.wait_for_timeout(2900)
        assert host.get_attribute("data-gallery-scene") == frozen
    else:
        previous = host.get_attribute("data-gallery-scene")
        pg.wait_for_function("(before)=>document.querySelector('[data-living-leaf]').dataset.galleryScene!==before",
                             arg=previous,timeout=12000)
        pg.locator(".cg-art-pause").click()
        assert pg.locator(".cg-art-pause").get_attribute("aria-pressed") == "true"
        previous = host.get_attribute("data-gallery-scene")
        pg.wait_for_timeout(2900)
        assert host.get_attribute("data-gallery-scene") == previous
    assert not errors,errors
    print("PASS",page_name,browser_type.name,"reduced" if reduce else "normal")
    ctx.close();browser.close()

if __name__ == "__main__":
    server = Server(("127.0.0.1",port),
      lambda *args,**kwargs:http.server.SimpleHTTPRequestHandler(*args,directory=str(ROOT),**kwargs))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    try:
      with sync_playwright() as p:
        for page in ("companies","careers","investors"):
          test(p.chromium,page,False)
          test(p.webkit,page,False)
          test(p.chromium,page,True)
    finally:
      server.shutdown()
