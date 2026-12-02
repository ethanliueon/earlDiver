#!/usr/bin/env python3
# (8.3.1, owner: "the pictures are a bit too clean... less bright, less defined") the cast as they are shown in the talk box:
# the owner's paintings (assets/people/*.png) are kept; this bakes a copy of each as seen down there (assets/people/talk):
# a little darker, a fifth of the colour gone, pulled toward the water's blue-green, lit from above and falling into shade lower
# down, a faint grain (a strong one read as static and killed the faces), the cut edge softened and the foot fading out so the bust stands in the box
# and is not pasted on it. Re-run after changing a portrait: python3 tools/grade_people.py
import os, sys
import numpy as np
from PIL import Image, ImageFilter
SRC = os.path.join(os.path.dirname(__file__), '..', 'assets', 'people'); OUT = os.path.join(SRC, 'talk'); os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(7)
for fn in sorted(os.listdir(SRC)):
    if not fn.endswith('.png'): continue
    im = Image.open(os.path.join(SRC, fn)).convert('RGBA'); a = np.asarray(im).astype(np.float32) / 255; rgb, al = a[..., :3], a[..., 3]
    h, w = al.shape; lum = (rgb * [0.3, 0.59, 0.11]).sum(-1, keepdims=True)
    rgb = lum + (rgb - lum) * 0.8                                   # colour drained
    rgb = rgb * np.array([0.88, 0.94, 0.95])                          # the water takes the red first
    rgb = 0.02 + rgb * 0.84                                         # darker, the blacks lifted a little (nothing is ink-black under water)
    yy = np.linspace(0, 1, h)[:, None, None]; rgb = rgb * (1.04 - 0.34 * np.clip((yy - 0.38) / 0.62, 0, 1) ** 1.3)  # lit from above, shade below
    g = rng.normal(0, 0.007, (h, w, 1)); g2 = np.asarray(Image.fromarray(((rng.random((h // 3 + 1, w // 3 + 1)) * 255).astype(np.uint8))).resize((w, h), Image.BILINEAR)).astype(np.float32)[..., None] / 255 - 0.5
    rgb = np.clip(rgb + g + g2 * 0.02, 0, 1)                        # grain, fine and a little coarse
    soft = np.asarray(Image.fromarray((al * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.9))).astype(np.float32) / 255
    al = np.minimum(al, soft * 1.08).clip(0, 1)                      # the cut edge softened, never widened
    al = al * np.clip((1 - np.linspace(0, 1, h)[:, None]) / 0.13, 0, 1) ** 0.8  # the foot fades into the box
    out = np.dstack([rgb, al]); Image.fromarray((out * 255).round().astype(np.uint8), 'RGBA').save(os.path.join(OUT, fn), optimize=True); print('graded', fn)
