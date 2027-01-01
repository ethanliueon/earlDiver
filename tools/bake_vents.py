# (10.12.0, the sheet of old-style assets; owner: "elevate them to the level of daves haul") The black smokers'
# chimneys, built with the rock builder (tools/rock) and baked: a spire of sulphide as a bundle of thin prisms, each
# its own five to seven sides, snapped into lengths and ending at its own height, so the spire's outline is broken all
# the way up and never ruled; one or two lesser spires on its flank, a stump, and a mound of fallen lengths and chips
# at its foot. (Two tries with the Haul's ray-caster came first and are gone: lifts of round lumps read as a stack
# of tyres, lumps of turned boxes as a stack of crates, a thick core with knobs as a carrot with warts.)
# Three pictures for short, middling and tall vents (5, 9 and 13 m), each in the frame the game's painter drew in
# (js/render_places.js drawVent: 4.4 m wide about the base's middle, 1.4 heights above the floor and 0.77 m below
# it); the game takes the nearest to a vent's height and turns every other one over.
# References: none could be fetched (Wikimedia Commons refuses requests from here): from memory of photographs of
# black smokers on the East Pacific Rise and the Mid-Atlantic Ridge; to be checked against photographs.
#   python3 tools/bake_vents.py [--preview out.png]   -> assets/vent/chimney0-2.webp
import sys, os
import numpy as np
from PIL import Image
sys.path.insert(0, 'tools')
import rock
from rock import fracture as F
PPM, SS, W = 96, 2, 4.4
HEIGHTS = (5.0, 9.0, 13.0)

def chimney(h, seed):
    rng = np.random.default_rng(seed); Hh = 1.4 * h + 0.77; fl = 1.4 * h; sc = rock.Scene(0, 0, W, Hh, PPM, SS, ('basalt',))
    sx = rng.choice([-1, 1]); c0 = rng.uniform(-0.15, 0.15); wob = rng.uniform(0, 6)
    peaks = [(c0, 0.62 + 0.016 * h, h * rng.uniform(0.9, 0.97), 0.05 * sx), (c0 + sx * rng.uniform(0.62, 0.8), 0.34, h * rng.uniform(0.42, 0.58), 0.0), (c0 - sx * rng.uniform(0.45, 0.6), 0.3, rng.uniform(0.9, 1.5), 0.0)]
    if h > 7: peaks.append((c0 - sx * rng.uniform(0.85, 1.05), 0.3, h * rng.uniform(0.2, 0.3), 0.0))
    def prof(x):                                               # the height of the chimney over the floor at x: the tallest spire there, over the mound
        xr = x - W / 2; best = 0.55 * np.exp(-(xr / 1.15) ** 2) - 0.12
        for (c, wd, ht, ln) in peaks:
            for q in np.linspace(0, 1, 24):                    # a spire is narrow at its head, swells and wanders on its way down
                cc = c + ln * ht * q ** 1.6 + 0.16 * np.sin(q * ht * 0.55 + wob + c * 3) * (0.3 + q); ww = wd * (1 - 0.84 * q ** 0.9) * (1 + 0.3 * np.sin(q * ht * 1.3 + wob + c))
                if abs(xr - cc) < ww: best = max(best, ht * q + 0.25 * ww * (1 - (abs(xr - cc) / ww) ** 2))
        return best
    cols = F.columns(0.1, W - 0.1, lambda x: fl - prof(x), Hh + 0.3, rng, r=0.105, rows=5, lean=0.0, top_rough=0.16, seg=(0.22, 0.9), z0=0.0, mat=0)
    for p in cols:
        v = p.verts(); c = p.centre(); back = np.clip(-c[2] / 0.2, 0, 5)
        if v[:, 1].min() > fl + 0.1 or prof(c[0]) < 0.16: continue   # nothing stands here (a stub alone on the floor reads as a tooth)
        if back > 1.2 and v[:, 1].min() < fl - prof(c[0]) * (1 - 0.1 * back): continue      # the ranks behind end lower, so the spire is round, not a wall
        p.tone *= (1 - 0.07 * back) * (0.8 + 0.5 * rng.random())
        if rng.random() < 0.4: F.knock_corners(p, rng, n=2, amount=0.05)
        sc.add(p)
    for k in range(int(46 + 2 * h)):                           # fallen lengths and chips heaped round its foot: the heap hides where the prisms go into the floor
        s = rng.uniform(0.14, 0.5); p = F.fragment(rng, s, 0.1, 0, rng.uniform(0.7, 1.2)); x = W / 2 + np.clip(rng.normal(0, 0.8), -1.9, 1.9)
        a = rng.uniform(0, 6.3); ca, sa = np.cos(a), np.sin(a)
        p.move(t=np.array([x, fl + rng.uniform(-0.45, 0.3) * np.exp(-((x - W / 2) / 1.3) ** 2) + 0.1, rng.uniform(0.25, 0.6)]), R=np.array([[ca, -sa, 0], [sa, ca, 0], [0, 0, 1.0]]))
        sc.add(p)
    res = sc.render(light=rock.solid.unit((-0.5, -0.68, 0.53)), silt=0.0, seed=seed, shadow=2.0)
    rgb = res['rgb'].astype(np.float32); a = res['a'].astype(np.float32); hh, ww = a.shape
    yy = (np.arange(hh)[:, None] + 0.5) / (hh / Hh); a = a * (yy < fl + 0.52 + 0.1 * np.sin(np.arange(ww)[None, :] / ww * 23.0))   # nothing of it hangs below its heap
    rgb = rgb * np.array([0.5, 0.48, 0.47])                    # sulphide: near black, a little warm
    stain = np.clip((rock.noise((hh, ww), 0.5 * PPM, seed + 3, 3) - 0.56) * 6, 0, 1) * np.clip((rock.noise((hh, ww), 0.09 * PPM, seed + 4, 2) - 0.35) * 3, 0, 1)
    rgb = rgb * (1 - 0.5 * stain[..., None]) + rgb.mean(axis=2, keepdims=True) * np.array([1.5, 0.95, 0.62]) * 0.5 * stain[..., None]      # ochre where it has seeped, in a few patches
    rgb = np.clip((rgb - 20) * 1.2 + 20, 0, 255)
    return Image.fromarray(np.dstack([rgb, a * 255]).astype(np.uint8), 'RGBA')

if __name__ == '__main__':
    pics = [chimney(h, 31 + i * 7) for i, h in enumerate(HEIGHTS)]
    if '--preview' in sys.argv:
        pv = Image.new('RGBA', (sum(p.width for p in pics) + 60, pics[-1].height), (40, 44, 50, 255)); x = 10
        for p in pics: lit = Image.eval(p.convert('RGB'), lambda v: min(255, int(v * 1.8))); pv.paste(lit, (x, pv.height - p.height), p.split()[3]); x += p.width + 20
        pv.convert('RGB').save(sys.argv[sys.argv.index('--preview') + 1])
    else:
        os.makedirs('assets/vent', exist_ok=True)
        for i, p in enumerate(pics): p.save(f'assets/vent/chimney{i}.webp', quality=92, method=6)
    print('chimneys baked', [p.size for p in pics])
