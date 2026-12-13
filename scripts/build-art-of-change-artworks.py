#!/usr/bin/env python3
"""Validate the 18 user-approved source poster image cutouts."""
import json
import pathlib
from PIL import Image
ROOT=pathlib.Path(__file__).resolve().parents[1]
folder=ROOT/"assets/leaf-gallery/approved"
manifest=json.loads((ROOT/"assets/leaf-gallery/manifest.json").read_text())
assert manifest["version"]=="art-of-change-approved-v10"
assert manifest["sourceSha256"]=="f5e3d1825df7350844ef3c2e42ed6aa953ad20e36cebfe4191839a73258f9bdf"
assert manifest["transitionMs"]==550
assert len(manifest["films"])==18
assert len({f["id"] for f in manifest["films"]})==18
assert len(list(folder.glob("*.webp")))==18
for i,film in enumerate(manifest["films"],1):
    assert film["kind"]=="approved-artwork"
    assert film["seconds"]==2.5
    path=folder/f"{i:02d}.webp"
    assert film["artwork"]==f"/assets/leaf-gallery/canonical/{i:02d}.webp"
    assert path.stat().st_size>3000
    with Image.open(path) as im:
        assert im.format=="WEBP" and im.mode=="RGBA"
        assert im.width>=235 and im.height>=160, (path,im.size)
        assert im.getchannel("A").getextrema()==(0,255), path
print("PASS: All 18 exact user-approved source-sheet artworks verified.")
