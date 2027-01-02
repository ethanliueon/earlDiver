# (10.27.0, owner: his five pictures of light bursting through water and dust; of the wedges and spears tried before,
# "the rods you made look unnatural") The rays of a Legendary's and a Mythical's release: not shapes but a field of
# light, hundreds of fine streaks of uneven length and brightness running out of a bright core and melting into one
# glow. Two pictures, no two streaks alike; the game lays one over the other turning opposite ways, so the rays shimmer
# as light through moving water does (render_screen.js). Deep blue at their ends, pale at the core: blue is power.
#   python3 tools/bake_rays.py  ->  assets/fx/rays_a.webp, rays_b.webp
import os
import numpy as np
from PIL import Image
from scipy import ndimage
N = 720; yy, xx = np.mgrid[0:N, 0:N].astype(float); cx = cy = N / 2
rr = np.hypot(xx - cx, yy - cy) / (N / 2); th = np.arctan2(yy - cy, xx - cx)
def ring(n, seed, sm):
    """a closed band of noise round the circle, n samples, smoothed"""
    r = np.random.default_rng(seed); v = r.random(n); return ndimage.gaussian_filter1d(v, sm, mode='wrap')
def look(band, th):
    n = len(band); u = (th + np.pi) / (2 * np.pi) * n; i0 = np.floor(u).astype(int) % n; f = u - np.floor(u); return band[i0] * (1 - f) + band[(i0 + 1) % n] * f
def rays(seed):
    # fine streaks (many, thin), broad shafts (few, soft) and the length each direction reaches
    fine = look(ring(1000, seed, 1.3), th);   # (10.28.0) fewer and broader: streaks finer than a pixel near the heart broke into dots fine = np.clip((fine - fine.mean()) / fine.std() * 0.9 + 0.35, 0, 3) ** 2.2
    mid = look(ring(420, seed + 1, 1.6), th); mid = np.clip((mid - mid.mean()) / mid.std() * 0.8 + 0.5, 0, 3) ** 1.6
    broad = look(ring(64, seed + 2, 1.4), th); broad = np.clip((broad - broad.mean()) / broad.std() * 0.7 + 0.8, 0.15, 2.5)
    reach = 0.32 + 0.62 * np.clip(look(ring(300, seed + 3, 2.5), th) * 1.6 - 0.25, 0, 1)             # how far out this way the light gets
    fall = np.clip(1 - rr / reach, 0, 1) ** 1.5 * np.exp(-rr * 1.1)
    streak = (0.55 * fine + 0.45 * mid) * broad * fall * (1 - np.exp(-(rr / 0.05) ** 2))              # none at the very middle: the core is its own glow
    core = np.exp(-(rr / 0.07) ** 2) * 0.5 + np.exp(-(rr / 0.24) ** 2) * 0.14     # (two are laid over each other: a full heart burnt out to white)                      # the bright heart and its soft bloom
    I = np.clip(streak * 0.95 + core, 0, 1.6)
    I *= np.clip((1 - rr) / 0.12, 0, 1)                                                              # gone before the picture's edge
    I = ndimage.gaussian_filter(I, 1.5)
    k = np.clip(rr / 0.55, 0, 1)[..., None]                                                          # pale at the heart, deep blue out along the rays
    col = np.array([214, 232, 255.0])[None, None] * (1 - k) + np.array([52, 104, 255.0])[None, None] * k
    grain = np.random.default_rng(seed + 9).normal(0, 0.012, I.shape)                                # a faint grain, so the glow never shows its steps
    a = np.clip(I + grain * (I > 0.01), 0, 1)
    return np.dstack([col, a[..., None] * 255]).astype(np.uint8)
os.makedirs('assets/fx', exist_ok=True)
for name, seed in (('a', 11), ('b', 57)):
    Image.fromarray(rays(seed), 'RGBA').save(f'assets/fx/rays_{name}.webp', quality=88, method=6); print('rays', name)
