# (9.13 mock, owner: "it just looks like too many rectangles"; after Vampire's Fall's dialogue) The talk plate in VFO's
# shape language, cut from the owner's own pieces (assets/ui/talk/box.webp, made by tools/bake_talk.py):
#   box_thin.webp  the plate with its frame thinned to the outer rim (the bright line and the dark line inside it); the
#                  wide grey band becomes board, except in the four corners, where the kelp roots stay whole and fade
#                  into the thin run over ~70 px
#   tab.webp       a trapezoid tab (wider at its base, short slanted shoulders), its rim cut from the plate's own top rim
#                  along the top and both slants, its base open: it stands on an edge and its board flows into the plate's
# Usage: python3 tools/bake_talk_thin.py
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage
OUT = 'assets/ui/talk/'
box = np.asarray(Image.open(OUT + 'box.webp').convert('RGBA')).astype(float)
H, W = box.shape[:2]
al = box[..., 3] / 255
d = ndimage.distance_transform_edt(al > 0.5)                      # distance in from the plate's outer edge
board = box[150:210, 500:1000, :3].reshape(-1, 3).mean(0)          # the board's own colour
soft = np.asarray(Image.fromarray(box[..., :3].astype(np.uint8)).filter(ImageFilter.GaussianBlur(18))).astype(float)
# how much of the original frame stays: all of it in the outer 21 px, none past 34 px, except near the corners
keep = np.clip((34 - d) / 13, 0, 1)
yy, xx = np.mgrid[0:H, 0:W]
cd = np.minimum(np.minimum(np.hypot(xx, yy), np.hypot(W - 1 - xx, yy)), np.minimum(np.hypot(xx, H - 1 - yy), np.hypot(W - 1 - xx, H - 1 - yy)))
corner = np.clip((190 - cd) / 70, 0, 1)                           # 1 within ~120 px of a corner, fading out to 190
lum = box[..., :3].mean(axis=2)
roots = ndimage.grey_dilation(np.clip((lum - 48) / 30, 0, 1), size=(5, 5))   # the kelp roots: the bright strands, a little round each
keep = np.maximum(keep, corner * roots)                               # in the corners only the roots stay, not the grey band
# the board where the band was: its colour with a little of the blurred texture, so it is not flat
fill = board * 0.8 + soft * 0.2
rgb = box[..., :3] * keep[..., None] + fill * (1 - keep[..., None])
a2 = np.where(d > 34, np.maximum(al, 0.94), al) * 255
a2 = a2 * (1 - (1 - keep) * 0) ; a2 = np.where((d > 21) & (keep < 1), np.maximum(a2, 0.94 * 255), a2)
Image.fromarray(np.dstack([np.clip(rgb, 0, 255), np.clip(a2, 0, 255)]).astype(np.uint8), 'RGBA').save(OUT + 'box_thin.webp', quality=92, method=6)

# the tab: a trapezoid 600 x 100, shoulders 34 px wide, open at its base
TW, TH, SL, FOOT = 600, 126, 34, 26  # FOOT: board below the base, laid over the plate's rim so tab and plate are one
rim_src = box[0:24, 420:1060]                                     # the plate's own top rim, both lines
rim_h = 22
def tab(fill_rgb):
    img = np.zeros((TH, TW, 4), float)
    m = Image.new('L', (TW, TH), 0); ImageDraw.Draw(m).polygon([(0, TH - FOOT), (SL, 4), (TW - SL, 4), (TW, TH - FOOT), (TW, TH), (0, TH)], fill=255)
    mask = np.asarray(m.filter(ImageFilter.GaussianBlur(0.7))).astype(float) / 255
    tex = np.asarray(Image.fromarray(box[60:300, 300:1200, :3].astype(np.uint8)).resize((TW, TH)).filter(ImageFilter.GaussianBlur(10))).astype(float)
    img[..., :3] = fill_rgb * 0.82 + tex * 0.18
    img[..., 3] = mask * 255
    # the rim: the plate's top rim laid along the top edge and down both slants (each slant a rotated piece of it)
    rim = Image.fromarray(rim_src.astype(np.uint8), 'RGBA')
    top = rim.crop((0, 0, TW - 2 * SL, rim_h)).resize((TW - 2 * SL + 6, rim_h))
    canvas = Image.fromarray(img.astype(np.uint8), 'RGBA')
    canvas.alpha_composite(top, (SL - 3, 0))
    ln = int(np.hypot(SL, TH - FOOT - 4)) + 8; ang = np.degrees(np.arctan2(TH - FOOT - 4, SL))
    piece = rim.crop((200, 0, 200 + ln, rim_h))
    lft = piece.rotate(ang, expand=True, resample=Image.BICUBIC); canvas.alpha_composite(lft, (-6, -4))
    rgt = piece.transpose(Image.FLIP_LEFT_RIGHT).rotate(-ang, expand=True, resample=Image.BICUBIC); canvas.alpha_composite(rgt, (TW - rgt.width + 6, -4))
    # nothing outside the trapezoid (plus the rim's own width), and the base open
    keep_m = Image.new('L', (TW, TH), 0); ImageDraw.Draw(keep_m).polygon([(-12, TH - FOOT), (SL - 10, -2), (TW - SL + 10, -2), (TW + 12, TH - FOOT), (TW + 12, TH), (-12, TH)], fill=255)
    c = np.asarray(canvas).astype(float); c[..., 3] *= np.asarray(keep_m.filter(ImageFilter.GaussianBlur(0.8))).astype(float) / 255
    return Image.fromarray(c.astype(np.uint8), 'RGBA')
tab(board).save(OUT + 'tab.webp', quality=92, method=6)
tab(board * 1.32 + 4).crop((0, 0, TW, TH - FOOT)).save(OUT + 'tab_raised.webp', quality=92, method=6)   # a reply   # a reply: a little lighter than the board, so it stands out without a colour
tab(board * 0.9).crop((0, 0, TW, TH - FOOT)).save(OUT + 'tab_down.webp', quality=92, method=6)   # pressed: sunk darker
print('baked box_thin, tab, tab_down')
