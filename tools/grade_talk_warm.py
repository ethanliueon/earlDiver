# (10.0.12, owner: the talk plate's rim and its kelp-root veins "look kind of green... I don't think that matches")
# The owner's plate picture is a faint grey-green (green the strongest channel by about 6 %), and olive is retired
# (9.2.0): this moves every such pixel to the kit's warm grey worn steel at the same lightness, by how green it is,
# so the blue-black board, the bone and the red are untouched. Run it after tools/bake_talk.py, bake_talk_thin and
# tools/bake_talk_flow.py (it does nothing to a picture already graded). Usage: python3 tools/grade_talk_warm.py [dir ...]
import sys, glob, os
import numpy as np
from PIL import Image
CAST = np.array([1.045, 1.0, 0.925])                       # tools/deep_metal.py's warm grey, a hair stronger for a picture
CAST = CAST / (0.3 * CAST[0] + 0.59 * CAST[1] + 0.11 * CAST[2])
def grade(p):
    im = Image.open(p).convert('RGBA'); a = np.asarray(im).astype(float) / 255
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; mx = a[..., :3].max(-1); mn = a[..., :3].min(-1)
    s = (mx - mn) / np.maximum(mx, 1e-6)
    w = np.clip((g - np.maximum(r, b)) * 60 + 0.2, 0, 1) * np.clip((0.30 - s) / 0.1, 0, 1) * np.clip((mx - 0.10) / 0.08, 0, 1)
    lum = 0.3 * r + 0.59 * g + 0.11 * b
    a[..., :3] = a[..., :3] * (1 - w[..., None]) + np.clip(lum[..., None] * CAST, 0, 1) * w[..., None]
    out = Image.fromarray((a * 255 + 0.5).astype('uint8'), 'RGBA')
    if p.endswith('.webp'): out.save(p, quality=93, method=6)
    else: out.save(p)
    return float((w * a[..., 3]).sum() / max(1.0, a[..., 3].sum()))
for d in (sys.argv[1:] or ['assets/ui/talk']):
    for p in sorted(glob.glob(os.path.join(d, '*.webp')) + glob.glob(os.path.join(d, '*.png'))): print(p, 'moved %.1f %%' % (100 * grade(p)))
