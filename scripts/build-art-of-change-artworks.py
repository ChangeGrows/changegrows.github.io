#!/usr/bin/env python3
"""Verify The Art of Change's 18 original, self-contained illustrations.

No network requests, source image search, or photography. Original ChangeGrows leaf
is applied by the player CSS, not distorted or changed in the artwork.
"""
import json
import pathlib
import xml.etree.ElementTree as ET
ROOT=pathlib.Path(__file__).resolve().parents[1]
folder=ROOT/"assets/leaf-gallery/illustrations"
manifest=json.loads((ROOT/"assets/leaf-gallery/manifest.json").read_text())
assert manifest["version"]=="art-of-change-illustrated-v6"
assert manifest["transitionMs"]==300
assert len(manifest["films"])==18
assert len({f["id"] for f in manifest["films"]})==18
files=sorted(folder.glob("*.svg"))
assert len(files)==18, f"Expected 18 illustrations, found {len(files)}"
for i,film in enumerate(manifest["films"],1):
    assert film["kind"]=="illustration"
    assert film["seconds"]==2.5
    path=folder/f"{i:02d}.svg"
    assert film["artwork"]==f"/assets/leaf-gallery/illustrations/{i:02d}.svg"
    assert path.stat().st_size>700, path
    raw=path.read_text()
    assert "<image" not in raw.lower() and "data:image/" not in raw.lower()
    assert "http://" not in raw.replace('http://www.w3.org/2000/svg','')
    assert "https://" not in raw and "<script" not in raw.lower()
    root=ET.fromstring(raw)
    assert root.tag=="{http://www.w3.org/2000/svg}svg"
    assert root.get("viewBox")=="0 0 1030 600"
    assert len(list(root.iter()))>8, path
print("PASS 18 original, verified, wholly local illustrated SVG scenes")
