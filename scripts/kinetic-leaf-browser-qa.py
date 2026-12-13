#!/usr/bin/env python3
"""Visual and functional QA for the 42-scene, art-directed ChangeGrows leaf gallery."""
import hashlib
import http.server
import json
import pathlib
import re
import socketserver
import threading
import time
import xml.etree.ElementTree as ET
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
REPORT = ROOT / "kinetic-leaf-browser-report"
REPORT.mkdir(exist_ok=True)
PORT = 18765
BASE = f"http://127.0.0.1:{PORT}"
MANIFEST = json.loads((ROOT/"assets/leaf-gallery/manifest.json").read_text())
FILMS = MANIFEST["films"]
LEAF = ET.fromstring((ROOT/"assets/changegrows-leaf.svg").read_text())
OFFICIAL_PATH = next(x for x in LEAF.iter() if x.tag.endswith("path")).attrib["d"]
assert len(FILMS) == 42
assert len(set(f["id"] for f in FILMS)) == 42
assert sum(f["seconds"] for f in FILMS) > 60
assert MANIFEST["transitionMs"] == 420
assert 'A Beautiful Imperfection' in (ROOT/"index.html").read_text()
assert "/assets/leaf-gallery/film-player.js" not in (ROOT/"index.html").read_text()
for page in ("companies","careers","investors"):
    html = (ROOT/page/"index.html").read_text()
    assert "/assets/leaf-gallery/film-player.js" in html
    assert "/assets/leaf-gallery/film-player.css" in html
    assert "/assets/kinetic-leaf.js" not in html
    assert html.count('data-living-leaf') == 1
for film in FILMS:
    assert film["kind"] in ("material","story","motion")
    assert film["seconds"] == 2.5
    path = ROOT / film["poster"].lstrip("/")
    root = ET.fromstring(path.read_text())
    assert root.attrib.get("viewBox") == "110 360 1030 600", film["id"]
    paths = [x.attrib.get("d","") for x in root.iter() if x.tag.endswith("path")]
    assert OFFICIAL_PATH in paths, "Wrong leaf silhouette: "+film["id"]
    assert "clip-path=\"url(#leaf)\"" in path.read_text()
    assert "animation:" in path.read_text(), "Static art: "+film["id"]

report={"tested_at_utc":time.strftime("%Y-%m-%dT%H:%M:%SZ",time.gmtime()),"films":[{"name":f["id"],"kind":f["kind"],"seconds":f["seconds"],"path_verified":True} for f in FILMS],"pages":[]}

def route_assets(route):
    if route.request.url.startswith(BASE) or route.request.url.startswith("data:"):
        route.continue_()
    else:
        route.abort()

def test_page(engine, name, viewport, route, reduced=False):
    browser=engine.launch(headless=True)
    ctx=browser.new_context(viewport=viewport,reduced_motion="reduce" if reduced else "no-preference")
    pg=ctx.new_page()
    pg.route("**/*",route_assets)
    errors=[]
    pg.on("pageerror",lambda error:errors.append(str(error)))
    pg.goto(BASE+"/"+route+"/",wait_until="domcontentloaded",timeout=30000)
    host=pg.locator("[data-living-leaf]")
    host.scroll_into_view_if_needed(timeout=12000)
    if reduced:
        pg.wait_for_function("document.querySelector('[data-living-leaf]').dataset.leafGallery === 'reduced-motion'",timeout=15000)
        assert not pg.locator(".cg-gallery-artwork").count()
        assert pg.locator(".cg-leaf-fallback").evaluate("e=>getComputedStyle(e).opacity")=="1"
    else:
        pg.wait_for_function("document.querySelector('[data-living-leaf]').dataset.leafGallery === 'gallery-4-thirty'",timeout=20000)
        assert host.get_attribute("data-gallery-count")=="42"
        assert host.get_attribute("data-gallery-scene") in {f["id"] for f in FILMS}, "Gallery did not initialize"
        assert pg.locator(".cg-gallery-layer.is-active .cg-gallery-artwork").evaluate("e=>e.tagName==='CANVAS' ? e.width>0 : e.tagName==='VIDEO' ? e.readyState>=2 : e.complete && e.naturalWidth>0")
        assert pg.locator(".cg-gallery-layer").count()==2
        pg.screenshot(path=str(REPORT/f"{route}-{name}.png"),full_page=False,timeout=20000)
        start_scene=host.get_attribute("data-gallery-scene")
        pg.wait_for_function("(old)=>document.querySelector('[data-living-leaf]').dataset.galleryScene !== old",arg=start_scene,timeout=13000)
        assert pg.locator(".cg-gallery-layer.is-active .cg-gallery-artwork").evaluate("e=>e.tagName==='CANVAS' ? e.width>0 : e.tagName==='VIDEO' ? e.readyState>=2 : e.complete && e.naturalWidth>0")
    assert not errors, f"{route} {name}: {errors}"
    ctx.close();browser.close()
    return {"page":route,"browser":name,"viewport":viewport,"reduced_motion":reduced,"result":"PASS"}

def test_gallery_assets(chromium):
    browser=chromium.launch(headless=True)
    page=browser.new_page(viewport={"width":800,"height":600})
    page.goto(BASE+"/assets/leaf-gallery/01-liquid-chrome.svg",wait_until="load")
    for film in FILMS:
        url=BASE+film["poster"]
        result=page.evaluate("""async url => {
          const img=new Image();img.src=url;await img.decode();const c=document.createElementNS('http://www.w3.org/1999/xhtml','canvas');
          c.width=1030;c.height=600;const ctx=c.getContext('2d',{willReadFrequently:true});
          ctx.drawImage(img,0,0,1030,600);
          const sample=ctx.getImageData(0,0,1030,600).data;
          let visible=0;for(let i=3;i<sample.length;i+=4)if(sample[i]>80)visible++;
          return {visible,pixel:c.toDataURL('image/png').slice(0,400)};
        }""",url)
        assert result["visible"]>55000,(film["id"],result["visible"])
    browser.close()

class Server(socketserver.ThreadingTCPServer):allow_reuse_address=True

if __name__=="__main__":
    srv=Server(("127.0.0.1",PORT),lambda *args,**kw:http.server.SimpleHTTPRequestHandler(*args,directory=str(ROOT),**kw))
    threading.Thread(target=srv.serve_forever,daemon=True).start()
    try:
        with sync_playwright() as p:
            test_gallery_assets(p.chromium)
            for route in ("companies","careers","investors"):
                report["pages"].append(test_page(p.chromium,"desktop-chromium",{"width":1440,"height":900},route))
                report["pages"].append(test_page(p.webkit,"iphone-webkit",{"width":390,"height":844},route))
                report["pages"].append(test_page(p.chromium,"reduced-motion",{"width":390,"height":844},route,True))
        print(json.dumps(report,indent=2))
    finally:
        (REPORT/"results.json").write_text(json.dumps(report,indent=2))
        srv.shutdown()
