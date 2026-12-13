#!/usr/bin/env python3
"""Build the material-based Art of Change gallery from human-made, openly licensed artwork.

The 18 scenes include nature, storybook cartoons, human life and fine art.\nSource imagery is searched on Wikimedia Commons and accepted only when its
metadata reports public-domain/CC0 status. Generated files are leaf-masked WebP.
The old JavaScript procedural pictures are not used.
"""
from __future__ import annotations

import io
import json
import pathlib
import random
import re
import time
import urllib.parse
from datetime import datetime, timezone

import requests
from PIL import Image, ImageEnhance, ImageOps, UnidentifiedImageError
import cairosvg

ROOT = pathlib.Path(__file__).resolve().parents[1]
MANIFEST = ROOT / "assets/leaf-gallery/manifest.json"
DEST = ROOT / "assets/leaf-gallery/artworks"
CREDITS = DEST / "SOURCES.json"
API = "https://commons.wikimedia.org/w/api.php"
USER_AGENT = "ChangeGrows-ArtOfChange/1.0 (https://changegrowsinc.com; noncommercial metadata retrieval and open-license artwork processing)"
S = requests.Session()
S.headers.update({"User-Agent": USER_AGENT, "Accept": "application/json"})
DEST.mkdir(parents=True, exist_ok=True)

# Art-direction search phrases map to the exact 18 existing gallery identities.
# Scene-specific searches, all illustration/paint/animation media, NEVER photos.
SEARCHES = [
    ["abstract modern painting oil brush strokes canvas artwork", "abstract expressionist painting Wikimedia Commons"],
    ["painted sunrise landscape illustration watercolor golden morning", "sunrise watercolor painting landscape"],
    ["bee character children's book illustration painting", "illustrated bees and berries painting"],
    ["butterfly flower watercolor botanical illustration art", "butterflies botanical illustration watercolor"],
    ["illustrated rainy garden watercolor painting", "rain drops painting children picture book"],
    ["fairytale village painting quaint cottages illustration", "Quaint Cottages"],
    ["painted sea waves Japanese woodblock ukiyo-e", "Hokusai great wave painting"],
    ["painted flower garden impressionist oil painting", "Monet garden flowers painting"],
    ["Peter Rabbit Beatrix Potter illustration painting", "PeterRabbit4"],
    ["illustration seedling flower grows botanical watercolor", "vintage botanical plant watercolor drawing"],
    ["winter forest snow painting illustration", "painting winter trees snow landscape"],
    ["starry night van gogh painting", "illustrated constellations star map art"],
    ["children playing illustration painting children's book", "antique watercolor children playing painting"],
    ["bird flight painted illustration watercolor", "Japanese bird painting ukiyo-e"],
    ["hot air balloon painting illustration 18th century", "Francesco Guardi Hot-Air Balloon Rising"],
    ["oil painting artists brushes colorful paint artwork", "abstract painterly brush strokes"],
    ["painted village twilight illuminated windows oil painting", "Arthur Edmund Grimshaw The Quayside"],
    ["garden hands growing flowers painting illustration", "vintage flowers painting botanical"],
]
# All results must pass hand-created artwork indicators, never photograph metadata.
ART_TERMS = re.compile(r"paint|artwork|drawing|illustrat|watercolor|watercolour|woodblock|ukiyo|etching|engraving|storybook|cartoon|comic|mural|sketch|lithograph|canvas|illuminat|marbl|abstract", re.I)
PHOTO_TERMS = re.compile(r"photograph|photo of|unsplash|pixabay|panoramio|flickr|iphone|smartphone|camera|raw image|photography", re.I)
# Exact sources we already visually identified as illustrations; no randomized substitutions.
PINNED = {
    0: "File:Abstract modern painting art on canvas with oil paint - title, 'no. 5.080' - painted on canvas in 1998 by artist Fons Heijnsbroek - free download art image in high resolution.jpg",
    1: "File:Van Gogh - Blühender Garten mit Pfad.jpeg",
    2: "File:Bees and Berries.jpg",
    4: "File:Marbled Paper (cropped).jpeg",
    5: "File:Quaint Cottages.PNG",
    6: "File:'The Great Wave off Kanagawa' by Hokusai, Honolulu Museum of Art.jpg",
    7: "File:Vincent van Gogh - Irises - Google Art Project.jpg",
    8: "File:PeterRabbit4.jpg",
    9: "File:Karl Friedrich Schinkel, paesaggio greco di fantasia con pastori a riposo, 1823, 02.jpg",
    10: "File:Wheat Field with Cypresses - Vincent van Gogh.jpg",
    11: "File:The Starry Night.jpg",
    14: "File:Francesco Guardi - Hot-Air Balloon Rising - WGA10880.jpg",
    16: "File:Arthur Edmund Grimshaw - The Quayside, Newcastle upon Tyne.jpg",
}

def get_json(params, tries=5):
    for attempt in range(tries):
        try:
            response = S.get(API, params=params, timeout=35)
            if response.status_code in (429, 502, 503, 504):
                raise requests.RequestException(f"Commons HTTP {response.status_code}")
            response.raise_for_status()
            body = response.json()
            if "error" in body:
                raise RuntimeError(f"Commons error: {body['error']}")
            return body
        except (requests.RequestException, ValueError) as exc:
            if attempt == tries - 1:
                raise
            time.sleep(min(18, 2 ** attempt + 1))
    raise RuntimeError("API retries exhausted")

def find_candidates(query):
    params = {
        "action": "query",
        "prop": "imageinfo",
        "iiprop": "url|size|mime|extmetadata",
        "iiurlwidth": "1400",
        "format": "json",
        "formatversion": "2",
    }
    if query.startswith("File:"):
        params["titles"] = query
    else:
        params.update({"generator": "search", "gsrsearch": query, "gsrnamespace": "6", "gsrlimit": "50"})
    data = get_json(params)
    pages = data.get("query", {}).get("pages", [])
    candidates = []
    for page in pages:
        infolist = page.get("imageinfo") or []
        if not infolist:
            continue
        info = infolist[0]
        meta = info.get("extmetadata") or {}
        license_name = re.sub("<[^>]+>", "", meta.get("LicenseShortName", {}).get("value", "")).strip().lower()
        # Public domain mark and CC0 licenses are verified on the file metadata.
        if not (license_name.startswith("cc0") or "public domain" in license_name or license_name.startswith("pd-")):
            continue
        if info.get("mime") not in ("image/jpeg", "image/png", "image/webp"):
            continue
        limit = 300 if query.startswith("File:") else 700
        if info.get("width", 0) < limit or info.get("height", 0) < limit:
            continue
        title = page.get("title", "")
        if re.search(r"ai.generated|midjourney|stable.diffusion|dall.e|synthetic|diagram|map|chart|logo|flag|screenshot", title, re.I):
            continue
        if not query.startswith("File:") and (PHOTO_TERMS.search(title) or not ART_TERMS.search(title)):
            continue
        # Favor wide images and proper paintings rather than tiny scans or photos of people.
        aspect = info["width"] / max(1, info["height"])
        score = max(0, 3 - abs(aspect - 1.65)) + (3 if "painting" in title.lower() else 0)
        if "texture" in title.lower() or "paper" in title.lower() or "art" in title.lower():
            score += 1
        candidates.append({
            "title": title, "score": score,
            "file_url": info.get("descriptionurl") or "https://commons.wikimedia.org/wiki/" + urllib.parse.quote(title.replace(" ", "_"), safe=":/_"),
            "url": info.get("thumburl") or info["url"],
            "artist": re.sub("<[^>]+>", "", meta.get("Artist", {}).get("value", ""))[:180],
            "license": license_name,
            "width": info["width"], "height": info["height"],
        })
    candidates.sort(key=lambda x: -x["score"])
    return candidates

def mask_for_leaf():
    svg = (ROOT / "assets/changegrows-leaf.svg").read_bytes()
    raster = cairosvg.svg2png(bytestring=svg, output_width=1030, output_height=600)
    return Image.open(io.BytesIO(raster)).convert("RGBA").getchannel("A")

def download_photo(url):
    for attempt in range(4):
        try:
            r = S.get(url, timeout=75, headers={"Accept": "image/webp,image/png,image/jpeg,image/*"})
            if r.status_code in (429, 502, 503, 504):
                raise requests.RequestException(f"image HTTP {r.status_code}")
            r.raise_for_status()
            if len(r.content) > 22_000_000:
                raise ValueError("Artwork too large")
            picture = Image.open(io.BytesIO(r.content))
            if picture.format not in ("JPEG", "PNG", "WEBP"):
                raise ValueError("Not a supported raster image")
            if picture.width * picture.height > 60_000_000:
                raise ValueError("Image pixel limit exceeded")
            picture.load()
            return ImageOps.exif_transpose(picture).convert("RGB")
        except (requests.RequestException, UnidentifiedImageError, ValueError, OSError):
            if attempt == 3:
                return None
            time.sleep(2 ** attempt)
    return None

def main():
    films = json.loads(MANIFEST.read_text())["films"]
    if len(films) != 18 or len(SEARCHES) != 18:
        raise RuntimeError("Exactly 18 curated pieces required")
    mask = mask_for_leaf()
    used = set()
    notes = []
    previous = json.loads(CREDITS.read_text()).get("sources", []) if CREDITS.exists() else []
    # Hard-stop on missing hand-made sources. Do not publish stock photos.
    for index, film in enumerate(films):
        path = DEST / f"{index+1:02d}-{film['id']}.webp"
        if len(previous) == 18 and path.exists() and previous[index].get("gallery_piece") == film["id"] and not PHOTO_TERMS.search(previous[index].get("original_file", "")) and ART_TERMS.search(previous[index].get("original_file", "")) and (index not in PINNED or previous[index].get("original_file") == PINNED[index]):
            notes.append(previous[index])
            used.add(previous[index]["original_file"])
            print(f"{index+1}/18 preserving reviewed imagery: {film['id']}", flush=True)
            continue
        queries = [PINNED[index]] if index in PINNED else SEARCHES[index]
        selected = None
        picture = None
        for query in queries:
            try:
                candidates = find_candidates(query)
            except Exception as e:
                print("Search failed:", query, str(e))
                continue
            for candidate in candidates:
                if candidate["title"] in used:
                    continue
                picture = download_photo(candidate["url"])
                if picture is not None:
                    selected = candidate
                    break
            if selected:
                break
        if not selected or picture is None:
            raise RuntimeError(f"No licensed hand-created illustration found for {film['id']}; refusing photographic fallback")
        used.add(selected["title"])
        artwork = ImageOps.fit(picture, (1030, 600), Image.Resampling.LANCZOS, centering=(0.5, 0.5))
        artwork = ImageEnhance.Contrast(artwork).enhance(0.98).convert("RGBA")
        artwork.putalpha(mask)
        artwork.save(path, "WEBP", quality=78, method=6)
        notes.append({
            "gallery_piece": film["id"],
            "original_file": selected["title"],
            "author": selected["artist"],
            "license": selected["license"],
            "source": selected["file_url"],
            "output": "/" + str(path.relative_to(ROOT)).replace("\\", "/"),
            "transformation": "Cropped and composited into the unchanged ChangeGrows leaf silhouette.",
        })
        print(f"{index+1}/18 {film['id']}: {selected['title']} ({path.stat().st_size} bytes)", flush=True)
        time.sleep(0.5)
    CREDITS.write_text(json.dumps({
        "gallery": "The Art of Change",
        "created_utc": datetime.now(timezone.utc).isoformat(),
        "sources": notes,
    }, indent=2) + "\n")
    print("Completed 18 independent material artwork assets.")

if __name__ == "__main__":
    main()
