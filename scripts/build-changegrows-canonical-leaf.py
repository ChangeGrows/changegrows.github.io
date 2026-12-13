#!/usr/bin/env python3
"""Recompose the 18 user-approved illustrations inside the exact canonical ChangeGrows leaf.

Uses only the already-approved poster artwork in assets/leaf-gallery/approved/.
Never recreates the design, replaces the official logo, or redraws the person.
The first illustration receives a separately composited foreground shoe layer.
"""
from pathlib import Path
from PIL import Image, ImageDraw
import io
import numpy as np
import cairosvg

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "assets/leaf-gallery/approved"
TARGET = ROOT / "assets/leaf-gallery/canonical"
LOGO = ROOT / "assets/changegrows-leaf.svg"
TARGET.mkdir(parents=True, exist_ok=True)

svg = LOGO.read_bytes()
assert b'viewBox="110 360 1030 600"' in svg, "Do not substitute or modify the official logo."
leaf = Image.open(io.BytesIO(cairosvg.svg2png(bytestring=svg, output_width=1030, output_height=600)))
leaf = leaf.convert("RGBA").getchannel("A")
assert leaf.size == (1030, 600)

for number in range(1, 19):
    source = SOURCE / f"{number:02d}.webp"
    assert source.is_file(), source
    approved = Image.open(source).convert("RGBA")
    assert approved.width >= 230 and approved.height >= 160

    # Approved image #1 has 35 extra poster pixels holding the shoes.
    # The leaf occupies the first 181 source pixels, so scale it independently.
    leaf_content = approved.crop((0, 0, approved.width, 181)) if number == 1 else approved

    # The poster itself has a warm paper substrate beyond each painted cutout.
    # Fill those source-alpha gaps with matching paper; do not extrapolate
    # unrelated colors or redraw artwork outside its actual source region.
    paper = Image.new("RGBA", leaf_content.size, (248, 235, 216, 255))
    paper.alpha_composite(leaf_content)
    composition = paper.convert("RGB").resize((1030, 600), Image.Resampling.LANCZOS).convert("RGBA")
    composition.putalpha(leaf)
    output = TARGET / f"{number:02d}.webp"
    composition.save(output, "WEBP", quality=84, method=3)
    assert output.stat().st_size > 4000

    if number == 1:
        # Only the source person's legs/feet may cross the outer silhouette.
        # This is a physically separate layer, never masked as part of the leaf.
        height = round(approved.height * 600 / 181)
        source_mapped = approved.resize((1030, height), Image.Resampling.LANCZOS)
        area = Image.new("L", approved.size, 0)
        ImageDraw.Draw(area).polygon(
            [(137, 117), (158, 110), (177, 128), (200, 130),
             (218, 157), (241, 171), (248, 179), (248, 216),
             (201, 216), (189, 202), (177, 185), (161, 169), (142, 157)],
            fill=255,
        )
        area = area.resize((1030, height), Image.Resampling.LANCZOS)
        foreground = np.array(source_mapped).copy()
        preserved_alpha = (np.asarray(area, dtype=np.float32) / 255) * foreground[:, :, 3]
        exterior = np.zeros((height, 1030), dtype=np.uint8)
        exterior[:600] = np.asarray(leaf)
        preserved_alpha *= (255 - exterior).astype(np.float32) / 255
        foreground[:, :, 3] = np.uint8(np.clip(preserved_alpha, 0, 255))
        overhang = Image.fromarray(foreground, "RGBA")
        overhang.save(TARGET / "01-foreground.webp", "WEBP", quality=86, method=3)
        assert np.asarray(overhang.getchannel("A"))[610:].max() > 0, "The shoe must remain outside the leaf."

# Canonical silhouette must be precisely the same alpha on every main illustration.
for number in range(1, 19):
    with Image.open(TARGET / f"{number:02d}.webp") as image:
        assert image.size == (1030, 600)
        mask = np.asarray(image.convert("RGBA").getchannel("A"))
        actual = np.asarray(leaf)
        assert np.max(np.abs(mask.astype("int16") - actual.astype("int16"))) <= 8
print("PASS: 18 approved compositions inside the exact original SVG, plus one shoe overhang")
