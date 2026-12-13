#!/usr/bin/env python3
"""Render the 18 user-approved ChangeGrows artworks to ONE unchanging official leaf.

Original poster leaf silhouettes are not a valid image background: their edges,
black rim and transparent corners must NEVER be stretched into the real logo.
Instead, sample only the INSIDE of the original painting, remap that interior to
the canonical leaf silhouette, and then apply the official SVG alpha exactly.
The Human Nature person's figure is isolated as its own foreground layer.
"""
from pathlib import Path
from PIL import Image
import io
import numpy as np
import cv2
import cairosvg
from scipy.ndimage import gaussian_filter1d

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "assets/leaf-gallery/approved"
TARGET = ROOT / "assets/leaf-gallery/canonical"
LOGO = ROOT / "assets/changegrows-leaf.svg"
TARGET.mkdir(parents=True, exist_ok=True)
svg = LOGO.read_bytes()
assert b'viewBox="110 360 1030 600"' in svg, "Official ChangeGrows logo must remain unchanged."
leaf = np.array(Image.open(io.BytesIO(cairosvg.svg2png(
    bytestring=svg, output_width=1030, output_height=600
))).convert("RGBA").getchannel("A"))
assert leaf.shape == (600, 1030)
H, W = leaf.shape
dy, dx = np.mgrid[:H, :W].astype(np.float32)

top_target = np.zeros(W)
bottom_target = np.zeros(W)
for x in range(W):
    ys = np.flatnonzero(leaf[:, x] > 64)
    if len(ys):
        top_target[x], bottom_target[x] = ys[0], ys[-1]
    else:
        top_target[x], bottom_target[x] = 300, 301
top_target = gaussian_filter1d(top_target, 2)
bottom_target = gaussian_filter1d(bottom_target, 2)

def isolate_person(art):
    """Use original drawn pixels, not a recreated person or a generated cartoon."""
    h, w = art.shape[:2]
    alpha = art[:, :, 3]
    outline = np.array([
        (14,126),(19,112),(33,100),(43,95),(50,94),(54,84),(52,77),
        (50,67),(53,58),(61,50),(66,44),(78,44),(87,49),(93,57),
        (99,64),(102,73),(94,83),(105,96),(111,112),(124,118),
        (140,111),(153,114),(171,133),(184,136),(190,150),(199,176),
        (207,180),(221,181),(243,195),(248,201),(248,211),(217,215),
        (196,210),(187,200),(178,182),(162,170),(149,168),(135,178),
        (102,174),(84,179),(60,178),(46,178),(32,177),(20,159)
    ], dtype=np.int32)
    seeds = [
        [(58,59),(66,52),(82,54),(88,66),(74,80),(55,71)],
        [(82,55),(94,61),(96,72),(84,80),(76,68)],
        [(28,120),(38,106),(51,100),(54,161),(33,170),(21,151)],
        [(62,87),(95,91),(111,119),(99,146),(66,159),(54,125)],
        [(99,130),(141,116),(161,138),(145,162),(79,166)],
        [(148,136),(176,140),(188,170),(173,175),(161,151)],
        [(188,188),(223,190),(239,203),(210,209)]
    ]
    mask = np.zeros((h, w), np.uint8)
    cv2.fillPoly(mask, [outline], cv2.GC_PR_FGD)
    mask[alpha < 80] = cv2.GC_BGD
    for seed in seeds:
        cv2.fillPoly(mask, [np.array(seed, np.int32)], cv2.GC_FGD)
    for seed in [
        [(104,10),(247,4),(231,91),(165,114),(130,109)],
        [(108,79),(138,78),(135,104),(110,102)]
    ]:
        cv2.fillPoly(mask, [np.array(seed, np.int32)], cv2.GC_BGD)
    bg = np.zeros((1,65), np.float64)
    fg = np.zeros((1,65), np.float64)
    cv2.grabCut(art[:,:,:3], mask, None, bg, fg, 7, cv2.GC_INIT_WITH_MASK)
    contour = (np.isin(mask,[cv2.GC_FGD,cv2.GC_PR_FGD])).astype("uint8") * 255
    contour = cv2.morphologyEx(contour, cv2.MORPH_CLOSE,
                               cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(3,3)))
    # Preserve the original bouquet, including its gold flowers and green stems.
    hsv = cv2.cvtColor(art[:,:,:3], cv2.COLOR_RGB2HSV)
    xx, yy = np.meshgrid(np.arange(w), np.arange(h))
    flowers = ((xx>=108)&(xx<=171)&(yy>=59)&(yy<=117) &
        (((hsv[:,:,0]>=13)&(hsv[:,:,0]<=49)&(hsv[:,:,1]>=63)&(hsv[:,:,2]>=55)) |
         ((hsv[:,:,0]>=48)&(hsv[:,:,0]<=92)&(hsv[:,:,1]>=78)&(hsv[:,:,2]>=35))))
    bloom = cv2.GaussianBlur(cv2.dilate(
        (flowers.astype(np.uint8)*255),
        cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(3,3))
    ),(3,3),.45)
    result = art.copy()
    result[:,:,3] = np.minimum(alpha, np.maximum(contour, bloom))
    return result

def full_bleed(art, number):
    if number == 1:
        art = art[:181]
    h, w = art.shape[:2]
    alpha = art[:,:,3]
    # Sample the painted interior, excluding the ORIGINAL poster ink outline.
    dist = cv2.distanceTransform(np.uint8(alpha>245),
                                 cv2.DIST_L2, cv2.DIST_MASK_PRECISE)
    valid = dist >= 5
    assert valid.any(), number
    ys, xs = np.nonzero(valid)
    left = max(2, float(np.percentile(xs,1)+1))
    right = min(w-3, float(np.percentile(xs,99)-1))
    source_x = np.float32(left+(right-left)*dx/(W-1))
    upper = np.full(w, np.nan)
    lower = np.full(w, np.nan)
    for i in range(w):
        yi = np.flatnonzero(valid[:,i])
        if len(yi):
            upper[i], lower[i] = yi[0], yi[-1]
    known = np.flatnonzero(np.isfinite(upper))
    upper = gaussian_filter1d(np.interp(np.arange(w),known,upper[known]),2)
    lower = gaussian_filter1d(np.interp(np.arange(w),known,lower[known]),2)
    sy0 = np.float32(np.interp(source_x,np.arange(w),upper))
    sy1 = np.float32(np.interp(source_x,np.arange(w),lower))
    progress = np.clip((dy-top_target[None,:])/
                       np.maximum(1,bottom_target-top_target)[None,:],0,1)
    source_y = np.float32(sy0+progress*(sy1-sy0))
    paint = art[:,:,:3].copy()

    if number == 1:
        # Only the sky gets inpainted to avoid doubling the character.
        original = np.array(Image.open(SOURCE/"01.webp").convert("RGBA"))
        person = isolate_person(original)
        clear = np.uint8((alpha<245)|(person[:181,:,3]>45))*255
        clear[59:116,110:173] = 255
        clear = cv2.dilate(clear,cv2.getStructuringElement(
            cv2.MORPH_ELLIPSE,(13,13)))
        paint = cv2.cvtColor(cv2.inpaint(
            cv2.cvtColor(paint,cv2.COLOR_RGB2BGR),clear,15,cv2.INPAINT_TELEA
        ),cv2.COLOR_BGR2RGB)
        # Front of the human is NOT clipped through the logo veins, and only
        # his legs/shoes intentionally cross the exterior edge.
        layer = Image.new("RGBA",(1030,716))
        rendered_person = Image.fromarray(person,"RGBA").resize(
            (637,555),Image.Resampling.LANCZOS)
        layer.alpha_composite(rendered_person,(85,56))
        layer.save(TARGET/"01-foreground.webp","WEBP",quality=90,method=4)
        assert np.asarray(layer.getchannel("A")).sum()>0

    # Preserve the original illustration geometry: one uniform scale, no
    # column-by-column warping. Extend the painted interior beyond its old rim.
    from scipy.ndimage import distance_transform_edt
    nearest = distance_transform_edt(~valid, return_distances=False, return_indices=True)
    extended = paint[nearest[0], nearest[1]]
    extended[valid] = paint[valid]
    scale = max(W/w, H/h)
    sw, sh = round(w*scale), round(h*scale)
    canvas = cv2.resize(extended, (sw,sh), interpolation=cv2.INTER_CUBIC)
    x0,y0 = (sw-W)//2,(sh-H)//2
    interior = canvas[y0:y0+H,x0:x0+W]
    # The exact SVG ALPHA is the single geometry authority across all scenes.
    image = Image.fromarray(np.dstack([interior,leaf]),"RGBA")
    image.save(TARGET/f"{number:02d}.webp","WEBP",quality=88,method=4)
    assert (TARGET/f"{number:02d}.webp").stat().st_size>4000
    return image

for n in range(1,19):
    approved = np.array(Image.open(SOURCE/f"{n:02d}.webp").convert("RGBA"))
    assert approved.shape[1]>=230 and approved.shape[0]>=160
    rendered = full_bleed(approved,n)
    assert rendered.size==(1030,600)
    recovered=np.asarray(rendered.getchannel("A"))
    assert np.array_equal(recovered,leaf),n
    print("PASS official full-bleed leaf",n,flush=True)

assert len(list(TARGET.glob("*.webp")))==19
print("PASS: 18 original artworks, full bleed, one exact official silhouette, foreground person.")
