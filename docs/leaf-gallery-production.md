# ChangeGrows — Living Leaf film studio

## Art direction

The official ChangeGrows SVG in `assets/changegrows-leaf.svg` is the **single source of truth**. Never redraw, stretch, replace, or approximate the two-leaf silhouette. The finished animation should transform the physical *medium*, not become flat cartoons pasted inside an unchanging logo.

The first curated edition has **12 authored studies**, rather than 42 rushed vignettes. Each scene has a material identity, a separate palette, and a distinct emotional purpose.

| Film | Studio treatment | Narrative |
|---|---|---|
| 01 Liquid Chrome | Sculptural mirrored metal, softbox sweep | Change |
| 02 Opal | Iridescent translucent glass, internal refraction | Wonder |
| 03 Kintsugi | Fired porcelain, gold-filled seams | Repair and resilience |
| 04 Copper | Brushed metallic warmth, dark edges | Energy |
| 05 Cathedral Glass | Colored refractive panes and lead seams | Light |
| 06 Silk & Origami | Folded fabric/paper and shadow geometry | Possibility |
| 07 First Bloom | Botanical branching, buds opening | Growth |
| 08 City Awakens | Architectural silhouettes, windows illuminating | Enterprise |
| 09 Lights at Home | A warm home on a winter evening | Belonging |
| 10 Constellation | Threads joining distant lights | Connection |
| 11 Crystal Prism | Faceted glass, caustic color | Discovery |
| 12 Family Tree | Branching canopy, glowing generations | Legacy |

## Production pipeline

1. **Art source:** each approved scene has a self-contained SVG film in `assets/leaf-gallery/`. Those 12 SVGs are the immediately usable motion artworks and the fallbacks.
2. **True physical rendering:** `scripts/render_leaf_blender.py` builds a bevelled/extruded 3D object from the original SVG path, using physically based glass/metal/porcelain/silk material studies, studio lights and animated normals. No generic 2D rectangular overlays are used in this 3D render pass.
3. **Encoding:** render transparent PNG sequences, encode VP9 WebM and H.264 MP4 at approved FPS. **Mask the MP4 video with the original SVG** in the browser, since H.264 lacks alpha. Poster remains the corresponding SVG.
4. **Manifest:** add videos to `assets/leaf-gallery/renders/`, then change the film's `rendered` value to `true` in `assets/leaf-gallery/manifest.json`. Unrendered scenes continue to use the SVG.
5. **Playback:** `assets/leaf-gallery/film-player.js` uses two overlapping layers for soft crossfades and pauses video when offscreen; no external CDN.
6. **Quality gate:** inspect at 390px iPhone, Android and desktop, verify no clipped material outside the official silhouette, test source scene transitions and reduced-motion static leaf. Judge each scene for physicality, emotional impact, distinctive medium and absence of clip-art silhouettes before enabling its rendered version.

## Blender local command

```bash
blender -b -t 4 --python scripts/render_leaf_blender.py -- --film 01-liquid-chrome --frames 180 --fps 30
```

`build/leaf-gallery/01-liquid-chrome/` contains transparent frames. **Do not claim the Blender films are shipped until those frames are actually rendered, encoded, reviewed, and committed.** The script supplies the production foundation; the 12 motion SVG artworks are the current gallery release.

## Invariants

- Exactly the existing two-leaf shape, using the original path.
- Companies, Careers and Investors only. Homepage **A Beautiful Imperfection** is untouched.
- Existing page headlines and navigation unchanged.
- Smooth perpetual loop, scene changes with no blank frame.
- Honor reduced-motion settings with a static silhouette.
- Keep art self-hosted and fast on phones. Avoid shipping unverified 60 FPS claims.
