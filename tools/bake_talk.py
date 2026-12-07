# (9.0.0, owner) The talk plate's painted parts, from the owner's own sheet (tools/ui_src/talk_parts.webp: the plate, its
# name plate, the reply plate normal / danger / pressed and the arrow, on a clear ground), cut apart and toned for the
# game: the board made see-through toward its middle and its texture quieter there, so the words sit on a calm surface;
# the metal's bright glints brought down and the whole softened half a pixel ("a bit too shiny and sharp"); the board
# deep blue-black (owner: "warm grey metal, deep blue-black, like the talk plate... that is the design"). A danger board
# (oxblood) for the plate a threat is said on. Writes assets/ui/talk/*.webp. Usage: python3 tools/bake_talk.py
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
SRC, OUT = 'tools/ui_src/talk_parts.webp', 'assets/ui/talk/'
a = np.asarray(Image.open(SRC).convert('RGBA')).copy()
def piece(x0, y0, x1, y1): return a[y0:y1, x0:x1].copy()
# the plate: its top edge is hidden under the name plate in the sheet, so that stretch is laid again from the clear edge to its right
box = piece(32, 176, 1505, 532); src = box[0:40, 1070:1300].copy(); x = 417
while x < 1059: w = min(230, 1059 - x); box[0:40, x:x + w] = src[:, :w]; x += w
PARTS = {'box': (box, 42, 0.94), 'name': (piece(452, 71, 1087, 179), 16, 1.0), 'btn': (piece(33, 721, 506, 894), 22, 1.0),
         'btn_red': (piece(532, 721, 1004, 894), 22, 1.0), 'btn_down': (piece(1030, 721, 1502, 894), 22, 1.0)}  # (9.12.4, owner) the name tab and replies solid: the plate's frame showed through them
BLUE = (0.80, 0.95, 1.16)        # the board's cast: deep blue-black
BLOOD = (1.30, 0.80, 0.78)       # the danger board: oxblood
def tone(arr, inner, a_in, cast, keep_hue=False, calm=0.65, blur=7):
    f = arr.astype(float) / 255; rgb, al = f[..., :3], f[..., 3]
    d = ndimage.distance_transform_edt(al > 0.5)
    k = np.clip((d - inner) / (inner * 0.45), 0, 1)[..., None]            # 0 on the frame, 1 well inside the board
    soft = np.asarray(Image.fromarray((rgb * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(blur))).astype(float) / 255
    rgb = rgb * (1 - calm * k) + soft * calm * k                           # the board's texture quieter toward the middle
    L = rgb.mean(axis=2, keepdims=True)
    rgb = rgb - (rgb - L) * 0.25 * (1 - k)                                 # the metal a little less coloured: warm grey
    rgb = np.where(L > 0.42, 0.42 + (rgb - 0.42) * 0.55, rgb)              # its bright glints brought down
    if not keep_hue: Lb = rgb.mean(axis=2, keepdims=True); rgb = rgb * (1 - k) + (Lb * np.array(cast)) * k
    al2 = al * (1 - k[..., 0] * (1 - a_in))
    out = np.dstack([np.clip(rgb, 0, 1), al2])
    return Image.fromarray((out * 255).astype(np.uint8), 'RGBA').filter(ImageFilter.GaussianBlur(0.6))
# (9.12.3, owner: "the blue looks a bit too hollow... you can still see too much texture towards the middle") the plate's
# board nearly solid and its middle much calmer (the stretched mottling read as blotches behind the words)
for n, (arr, inner, a_in) in PARTS.items():
    kw = dict(calm=0.92, blur=16) if n == 'box' else {}
    tone(arr, inner, a_in, BLUE, keep_hue=(n == 'btn_red'), **kw).save(OUT + n + '.webp', quality=90, method=6)
tone(box, 42, 0.94, BLOOD, calm=0.92, blur=16).save(OUT + 'box_danger.webp', quality=90, method=6)
tone(PARTS['name'][0], 16, 1.0, BLOOD).save(OUT + 'name_danger.webp', quality=90, method=6)
Image.fromarray(piece(1409, 595, 1494, 682)).filter(ImageFilter.GaussianBlur(0.4)).save(OUT + 'arrow.webp', quality=92, method=6)
print('baked', sorted(PARTS) + ['box_danger', 'name_danger', 'arrow'])
