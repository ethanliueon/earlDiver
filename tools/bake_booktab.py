# (9.2.0) the journal's side tabs: the green cloth tab (assets/ui/book/tab.png) in the book's blue-black cloth, its
# weave, wear and stitching kept (only the colour moves, by the light of each pixel). The tab in use stays paper.
# Usage: python3 tools/bake_booktab.py  ->  assets/ui/deep/booktab.png
import numpy as np
from PIL import Image
a = np.asarray(Image.open('assets/ui/book/tab.png').convert('RGBA')).astype(float)
L = a[..., :3].mean(axis=2); lo, hi = np.percentile(L[a[..., 3] > 128], [2, 98])
t = np.clip((L - lo) / max(1, hi - lo), 0, 1)[..., None]
DARK, LIGHT = np.array([12, 16, 23.0]), np.array([66, 74, 84.0])
rgb = DARK * (1 - t) + LIGHT * t
Image.fromarray(np.dstack([rgb, a[..., 3:]]).astype(np.uint8), 'RGBA').save('assets/ui/deep/booktab.png', optimize=True)
print('booktab.png')
