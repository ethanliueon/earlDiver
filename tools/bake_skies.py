# (9.4.1, owner: "prepared skies... overcast... storm", his references docs/v9_record/owner_69440_2-4 and owner_69195_2:
# a heavy grey cloud ceiling, lumpy bases lit thin at the gaps, and a dark storm sea under a low grey sky) The sky's cloud
# decks for the weather, baked once, tiling sideways, transparent where the sky shows:
#   deck_overcast.png  a continuous grey ceiling of soft rolls (stratocumulus), lighter where thin, darker underneath, a
#                      few pale gaps; it covers the fair sky's clouds when the weather turns
#   deck_storm.png     lower, heavier and darker masses with ragged scud along their bases
# Made from spectral noise (seamless across the tile), lit from above: each point compared with the density a little
# above it, so tops catch the light and the undersides go dark, as real cloud does. Run: python3 tools/bake_skies.py
import numpy as np
from PIL import Image
from scipy import ndimage

rng = np.random.default_rng(7)

def spectral(h, w, beta, aniso=1.0, fmin=3.0, fmax=None):
    """noise with a 1/f^beta spectrum between fmin and fmax cycles across the tile (tiles both ways); aniso > 1 stretches
    its features sideways"""
    fy = np.fft.fftfreq(h)[:, None] * h / w * aniso; fx = np.fft.fftfreq(w)[None, :]
    f = np.sqrt(fx * fx + fy * fy) * w; f[0, 0] = 1
    amp = 1 / f ** beta * np.clip((f - fmin * 0.5) / (fmin * 0.5), 0, 1)
    if fmax: amp *= np.exp(-(f / fmax) ** 2)
    ph = np.exp(2j * np.pi * rng.random((h, w)))
    n = np.real(np.fft.ifft2(amp * ph)); n -= n.mean(); return n / n.std()

def deck(W, H, cover, lumps, under, base, scud, lift):
    v = np.linspace(0, 1, H)[:, None]
    big = spectral(H, W, 1.7, aniso=3.4, fmin=4, fmax=34)     # the masses, wider than tall
    fine = spectral(H, W, 1.3, aniso=2.4, fmin=16, fmax=120)  # their billows and rolls
    n = big + fine * 0.45 * lumps
    top = np.clip(v / 0.16, 0, 1) ** 1.5                      # soft into the sky above
    bot = np.clip((base - v) / 0.18, 0, 1)                    # a soft, lumpy base
    d = 1 / (1 + np.exp(-(n + cover) * 1.7)) * top * bot     # a smooth threshold: cloud or sky
    if scud:                                                  # ragged scud hanging under the base
        s = spectral(H, W, 1.1, aniso=3.0, fmin=12, fmax=260); band = np.exp(-((v - (base - 0.05)) / 0.06) ** 2)
        d = np.maximum(d, 1 / (1 + np.exp(-(s + 0.3) * 1.8)) * band * 0.85)
    d = ndimage.gaussian_filter(d, 2.2, mode='wrap')
    # light from above: where the cloud thins going up it is a sunlit top, where it thickens going up it is a base in shade
    grad = ndimage.gaussian_filter(np.roll(d, 16, axis=0) - d, 7, mode='wrap')   # (density above) - (here)
    shade = np.clip(0.6 - grad * 1.3 - v * 0.4 + lift + (1 - d) * 0.15, 0, 1)
    lit, dark = np.array([0.86, 0.87, 0.88]), np.array(under)
    col = dark[None, None, :] * (1 - shade[..., None]) + lit[None, None, :] * shade[..., None]
    col = col * (1 + 0.04 * np.clip(fine, -2, 2)[..., None])
    a = np.clip(d * 1.35, 0, 1)
    return np.dstack([np.clip(col, 0, 1), a])

for name, args in (('overcast', dict(cover=0.9, lumps=0.9, under=(0.42, 0.44, 0.48), base=0.86, scud=False, lift=0.12)),
                   ('storm', dict(cover=1.4, lumps=1.2, under=(0.2, 0.21, 0.25), base=0.8, scud=True, lift=-0.08))):
    img = deck(2048, 520, **args)
    Image.fromarray((img * 255).astype(np.uint8), 'RGBA').save(f'assets/sky/deck_{name}.png', optimize=True)
    print('deck', name)
