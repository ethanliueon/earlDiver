# (9.13.3, owner: his kit sheet of settings pieces, owner_kit_settings) The settings' pieces cut from the owner's sheet
# (tools/ui_src/kit/owner_kit_settings.webp, 1536 x 1024, drawn on black): the switch on (its red light lit, the
# knob right) and off (knob left), the two check boxes, and the slider's track, red fill and knob. The black round each
# piece is cut away by a flood from the crop's edge (only near-black joined to the edge goes), so the dark steel stays.
# Usage: python3 tools/bake_settings_kit.py   -> assets/ui/kit/set_*.png
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
src = np.asarray(Image.open('tools/ui_src/kit/owner_kit_settings.webp').convert('RGB')).astype(float)
CUTS = {'set_sw_on': (60, 128, 350, 240), 'set_sw_off': (60, 310, 350, 420), 'set_check_off': (72, 628, 208, 760),
        'set_check_on': (272, 628, 408, 760), 'set_track': (418, 128, 912, 196), 'set_track_full': (418, 396, 912, 466)}
for name, (x0, y0, x1, y1) in CUTS.items():
    c = src[y0:y1, x0:x1]; L = c.max(2)
    dark = L < 22
    lab, n = ndimage.label(dark); edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(edge))
    a = (~bg).astype(float); a = ndimage.binary_opening(a > 0.5, iterations=1).astype(float)
    a = np.asarray(Image.fromarray((a * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.7))).astype(float)
    ys, xs = np.where(a > 8); c, a = c[ys.min():ys.max() + 1, xs.min():xs.max() + 1], a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    Image.fromarray(np.dstack([c, a]).astype(np.uint8), 'RGBA').save(f'assets/ui/kit/{name}.png')
    print(name, c.shape[1], 'x', c.shape[0])
