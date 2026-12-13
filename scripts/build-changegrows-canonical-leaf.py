#!/usr/bin/env python3
"""Build approved hand-painted artwork inside the exact official ChangeGrows SVG.
Artwork 01 is a painted landscape, adapted from the approved artwork 13.
The original seated person and ALL foreground cutouts are removed.
"""
from pathlib import Path
from PIL import Image, ImageFilter
from scipy.ndimage import distance_transform_edt
import io
import cv2
import numpy as np
import cairosvg

ROOT=Path(__file__).resolve().parents[1]
SOURCE=ROOT/"assets/leaf-gallery/approved"
TARGET=ROOT/"assets/leaf-gallery/canonical"
TARGET.mkdir(parents=True,exist_ok=True)
svg=(ROOT/"assets/changegrows-leaf.svg").read_bytes()
assert b'viewBox="110 360 1030 600"' in svg, "Never alter the official leaf"
leaf=np.array(Image.open(io.BytesIO(cairosvg.svg2png(
    bytestring=svg,output_width=1030,output_height=600
))).convert("RGBA").getchannel("A"))
assert leaf.shape==(600,1030)
H,W=leaf.shape
(TARGET/"01-foreground.webp").unlink(missing_ok=True)

def compose(number):
    # Scene 1: new landscape based on the approved printmaking mountains,
    # not the original person. Flip + cool dawn color grading distinguishes it.
    source=13 if number==1 else number
    art=np.array(Image.open(SOURCE/f"{source:02d}.webp").convert("RGBA"))
    assert art.shape[0]>=160 and art.shape[1]>=230
    if number==1:
        art=cv2.flip(art,1)
        hsv=cv2.cvtColor(art[:,:,:3],cv2.COLOR_RGB2HSV)
        sky=(hsv[:,:,0]<=27)&(hsv[:,:,1]>80)
        hsv[:,:,0][sky]=np.uint8(np.clip(
            160+hsv[:,:,0][sky].astype(np.float32)*.35,0,179))
        hsv[:,:,1][sky]=np.uint8(hsv[:,:,1][sky].astype(np.float32)*.65)
        art[:,:,:3]=cv2.cvtColor(hsv,cv2.COLOR_HSV2RGB)
    h,w=art.shape[:2]
    valid=cv2.distanceTransform(
        np.uint8(art[:,:,3]>245),cv2.DIST_L2,cv2.DIST_MASK_PRECISE)>=6
    assert valid.any()
    paint=art[:,:,:3]
    # Extend original opaque brushwork outside crop edges using the closest
    # actual painted pixels. Inpainting smeared fine lines.
    invalid=~valid
    _,indices=distance_transform_edt(invalid,return_indices=True)
    filled=paint[tuple(indices)].copy()
    # The previous 11px blurred backdrop and 21px wide blend baked soft
    # patches into every WebP. That cannot be fixed by CSS filters or masks.
    # Make a proportionally scaled, center-cropped, sharp, full-bleed backdrop.
    cover=max(W/w,H/h)
    cw,ch=max(W,round(w*cover)),max(H,round(h*cover))
    background=cv2.resize(filled,(cw,ch),interpolation=cv2.INTER_CUBIC)
    bx,by=(cw-W)//2,(ch-H)//2
    canvas=background[by:by+H,bx:bx+W].astype(np.float32).copy()
    assert canvas.shape==(H,W,3)

    # Restore the recognisable artwork in its original aspect ratio.
    # Crisp source boundary (no 21px feather or blurred halo).
    factor=min(W/w,H/h)
    sw,sh=round(w*factor),round(h*factor)
    core=cv2.resize(filled,(sw,sh),interpolation=cv2.INTER_CUBIC)
    x0,y0=(W-sw)//2,(H-sh)//2
    coverage=cv2.resize(np.uint8(valid)*255,(sw,sh),
                        interpolation=cv2.INTER_NEAREST).astype(np.float32)[:,:,None]/255
    region=canvas[y0:y0+sh,x0:x0+sw]
    canvas[y0:y0+sh,x0:x0+sw]=region*(1-coverage)+core*coverage

    # Recover fine line and brush detail from upscaled original cutouts.
    # This is restrained unsharp enhancement, not a softened image.
    painted=Image.fromarray(np.uint8(np.clip(canvas,0,255)),"RGB")
    painted=painted.filter(ImageFilter.UnsharpMask(radius=0.7,percent=120,threshold=1))
    result=painted.convert("RGBA")
    result.putalpha(Image.fromarray(leaf,"L"))
    result.save(TARGET/f"{number:02d}.webp","WEBP",lossless=True,method=6,exact=True)
    assert np.array_equal(np.asarray(result.getchannel("A")),leaf)
    print(f"PASS artwork {number:02d}",flush=True)

for number in range(1,19):
    compose(number)
assert len(list(TARGET.glob("*.webp")))==18
print("PASS: 18 full-bleed exact SVG leaves; first is landscape, no people")
