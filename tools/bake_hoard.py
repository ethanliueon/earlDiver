# (10.9.0, the asset sheet's worst: the pass of 1 January had said "the hoard's basalt columns are flat teal rectangles
# hanging in a row") The Old One's hoard: the hanging mass of basalt columns its things are strung from, built with the
# rock builder (tools/rock: columnar basalt, each column its own five to seven sides, snapped into lengths, ending at
# its own height) and baked. The columns are built standing and lit from below, and the picture is turned over: so they
# hang, broken ends down, lit from above. One column comes down to each of the nine places the game strings a thing
# from (js/origins_art.js HOARD.tips), with an iron ring at its end; between them the mass is shorter and further back.
# It goes up into the dark at its head.   python3 tools/bake_hoard.py [--preview out.png]
import sys, os
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, 'tools')
import rock
from rock import fracture as F

PPM, SS, W, H = 110, 2, 10.0, 7.0
TIPS = [[1.0, 3.9], [2.1, 5.2], [3.2, 4.4], [4.3, 6.1], [5.3, 5.0], [6.4, 6.5], [7.4, 4.7], [8.4, 5.6], [9.2, 3.6]]
rng = np.random.default_rng(1800)
sc = rock.Scene(0, 0, W, H, PPM, SS, ('basalt',))
jit = np.cumsum(np.random.default_rng(7).normal(0, 0.22, 64))
def length(x):                                    # how far down the mass hangs at x: long at a tip, short between
    L = 2.1 + 0.35 * np.sin(x * 1.7) + 0.25 * jit[int(x * 5.3) % 64] * 0.5
    for tx, ty in TIPS: L = max(L, ty - 0.05 - 4.0 * max(0.0, abs(x - tx) - 0.32) ** 1.1)
    return float(np.clip(L, 1.2, 6.8))
cols = F.columns(-0.5, W + 0.5, lambda x: H - length(x), H + 0.8, rng, r=0.26, rows=5, lean=0.02, top_rough=0.22, seg=(0.45, 2.0), z0=0.0, mat=0)
for p in cols:
    c = p.centre(); back = np.clip(-c[2] / 0.45, 0, 4)                       # the ranks behind are shorter and darker
    v = p.verts()
    if back > 0.6 and v[:, 1].min() < H - (length(c[0]) * (1 - 0.13 * back)): continue
    p.tone *= (1 - 0.13 * back) * 1.15
    F.knock_corners(p, rng, n=2, amount=0.07) if rng.random() < 0.5 else None
    sc.add(p)
res = sc.render(light=rock.solid.unit((-0.5, 0.68, 0.53)), silt=0.0, seed=18, shadow=2.2)
rgb = res['rgb'][::-1].astype(np.float32); a = res['a'][::-1].astype(np.float32)
# the depth's cold cast, a little growth in colonies low on the columns, and the head lost in the dark
hh, ww = a.shape; yy = (np.arange(hh)[:, None] + 0.5) / PPM + np.zeros((1, ww))
rgb = rgb * np.array([0.78, 0.9, 0.94]) * 0.62
grow = (rock.noise((hh, ww), 0.16 * PPM, 31, 3) > 0.76) & (rock.noise((hh, ww), 1.3 * PPM, 32, 2) > 0.6) & (yy > 1.6)
rgb = np.where(grow[..., None], rgb * 0.72 + np.array([40, 46, 40]) * 0.28, rgb)
dark = np.clip((yy - 0.15) / 2.6, 0, 1) ** 1.25; rgb *= (0.35 + 0.65 * dark)[..., None]; a = a * dark     # it thins away upward (through the depth's veil a fade to black showed as a pale block with a ruled top)
rgb = np.clip((rgb - 26) * 1.25 + 26, 0, 255)                                                                # a little more bite: the veil flattens it
im = Image.fromarray(np.dstack([np.clip(rgb, 0, 255), a * 255]).astype(np.uint8), 'RGBA')
d = ImageDraw.Draw(im)
tips = []
for tx, ty in TIPS:                                                          # an iron ring let into each long column's end: where the column really ends
    x0, x1 = int((tx - 0.22) * PPM), int((tx + 0.22) * PPM); colmax = [(np.nonzero(a[:, i] > 0.5)[0].max() if (a[:, i] > 0.5).any() else 0, i) for i in range(x0, x1)]; yb, xi = max(colmax); tips.append([round(xi / PPM, 2), round(yb / PPM + 0.03, 2)])
    cx, cy, r = xi, yb + 0.02 * PPM, 0.055 * PPM
    d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=(34, 36, 35, 255), width=4); d.arc([cx - r, cy - r, cx + r, cy + r], 200, 330, fill=(96, 84, 74, 255), width=2)
if '--preview' in sys.argv:
    bg = Image.new('RGBA', im.size, (10, 18, 24, 255)); lit = Image.eval(im.convert('RGB'), lambda v: min(255, int(v * 2.2))); bg.paste(lit, (0, 0), im.split()[3]); bg.convert('RGB').save(sys.argv[sys.argv.index('--preview') + 1])
else:
    os.makedirs('assets/oldone', exist_ok=True); im.save('assets/oldone/hoard.webp', quality=92, method=6)
print('hoard', im.size, 'tips', tips)
