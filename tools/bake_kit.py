# (9.9.0) The kit, baked from the owner's own pictures (docs/STYLE_GUIDE.md section 10, owner: "I'd go with steel"):
#  - the plates (buttons, tabs, the money box, the sunken well, the empty slot, the close, the divider) cut from his
#    steel sheet docs/v9_record/owner_981_1.webp, kept as cut pieces in tools/ui_src/kit/*.png: here their dark ground is
#    taken away and they are trimmed and written to assets/ui/kit/<name>.webp;
#  - the panel frame from his generated frame docs/v9_record/owner_984_frame.webp: its four corners (each its own, the
#    coral cleared from inside the frame; one with its coral kept for the legendary), a plain length of the top bar and
#    of the side bar, and one rope lashing, written to assets/ui/kit/frame_*.webp. js/kitframe.js lays them out at any
#    size (corners, then the bars tiled, ropes at uneven places).
# Usage: python3 tools/bake_kit.py
import os
import numpy as np
from PIL import Image
R = os.path.dirname(os.path.abspath(__file__)) + '/..'
SRC, OUT = R + '/tools/ui_src/kit/', R + '/assets/ui/kit/'
os.makedirs(OUT, exist_ok=True)

def cut(path):
    """a piece with its dark ground taken away (the ground's colour is read from the piece's own border), trimmed"""
    a = np.asarray(Image.open(path).convert('RGB')).astype(float)
    bgc = np.median(np.concatenate([a[:2].reshape(-1, 3), a[-2:].reshape(-1, 3), a[:, :2].reshape(-1, 3), a[:, -2:].reshape(-1, 3)]), axis=0)
    d = np.sqrt(((a - bgc) ** 2).sum(axis=2)); al = np.clip((d - 6) / 14, 0, 1)
    im = Image.fromarray(np.dstack([a, al * 255]).astype(np.uint8), 'RGBA'); return im.crop(im.getbbox())

for f in sorted(os.listdir(SRC)):
    if not f.endswith('.png'): continue
    im = cut(SRC + f); im.save(OUT + f[:-4] + '.webp', quality=92, method=6); print(f[:-4], im.size)

# the frame
im = Image.open(R + '/docs/v9_record/owner_984_frame.webp').convert('RGB'); a = np.asarray(im).astype(float)
al = np.clip((a.max(axis=2) - 12) / 16, 0, 1)
X0, X1, Y0, Y1 = 54, 1482, 46, 967   # the frame's outer edges in his picture
BI, CB = 40, 200                     # the bar's thickness; the corner box measured from the outer edge
def rgba(c, m): return Image.fromarray(np.dstack([c, m * 255]).astype(np.uint8), 'RGBA')
def corner(x, y, fx, fy, keep):
    xs = slice(x, x + CB) if not fx else slice(x - CB, x); ys = slice(y, y + CB) if not fy else slice(y - CB, y)
    c = a[ys, xs].copy(); m = al[ys, xs].copy()
    if not keep:
        yy, xx = np.mgrid[0:CB, 0:CB]
        ix = (xx > BI + 10) if not fx else (xx < CB - BI - 10); iy = (yy > BI + 10) if not fy else (yy < CB - BI - 10)
        m[ix & iy] = 0
    return rgba(c, m)
parts = {'frame_tl': corner(X0, Y0, False, False, False), 'frame_tr': corner(X1, Y0, True, False, False),
         'frame_bl': corner(X0, Y1, False, True, False), 'frame_br': corner(X1, Y1, True, True, False),
         'frame_leg': corner(X0, Y0, False, False, True),
         'frame_top': rgba(a[Y0:Y0 + BI + 4, X0 + CB:X0 + CB + 520], al[Y0:Y0 + BI + 4, X0 + CB:X0 + CB + 520]),
         'frame_side': rgba(a[Y0 + CB:Y0 + CB + 230, X0:X0 + BI + 4], al[Y0 + CB:Y0 + CB + 230, X0:X0 + BI + 4]),
         'frame_rope': rgba(a[470:530, X0 - 12:X0 + BI + 14], al[470:530, X0 - 12:X0 + BI + 14])}
for k, v in parts.items(): v.save(OUT + k + '.webp', quality=92, method=6); print(k, v.size)
