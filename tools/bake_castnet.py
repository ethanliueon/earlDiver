"""(9.19.0, owner: the Cast net was "literally like 2D over the screen, a flat net... I was thinking more of like a 3D
effect, because this is now a 2.5D game") A cast net built as a 3D mesh and baked as frames, made in advance:
  throw  - thrown bunched, it spins and blooms open into a wide disc seen at a slant, the lead line leading;
  purse  - it turns over into a bell, the weights sinking first, then the purse line draws the rim in and up until it
           hangs shut as a bag.
Each frame is two layers, the mesh behind the net's middle and the mesh in front of it, so the game draws what it caught
between them, inside the net. Real cast nets (reference: fishermen's cast nets photographed mid-throw on Wikimedia
Commons; known from life): a cone of knotted diamond mesh, a lead line of small weights round the rim, brails inside.
Two kinds: 'cast' (Cast, Cast+) and 'drag' (Dragnet: wider, sky-blue glass floats among the leads).
Writes assets/fx/castnet_{kind}_{back,front}.png, a row of FR frames of CELL px each."""
import math, numpy as np
from PIL import Image, ImageDraw
from pathlib import Path
OUT = Path(__file__).resolve().parent.parent / 'assets' / 'fx'
CELL, SS = 256, 4                    # a frame's size, drawn 4 times larger and brought down (smooth lines)
RIM = 100                            # the open net's rim radius in px of a frame
NT, NP = 14, 14                      # throw frames, purse frames
NU, NV = 7, 22                       # rings from apex to rim, spokes round (fewer: a dense regular mesh made a machine's moire)
ELEV = math.radians(16)              # the view a little from above

def ease(t): return t * t * (3 - 2 * t)

def state(phase, t):
    """the net's shape at a moment: rim radius, bell depth, tilt of its axis toward the viewer, spin, rim waves"""
    if phase == 'throw':
        e = 1 - (1 - t) ** 2.4                       # opens fast, then settles
        return dict(R=0.22 + 0.78 * e, D=0.55 - 0.38 * e, tilt=math.radians(48 - 14 * e), spin=t * 2.1, wave=0.10 * (1 - t) + 0.035, wph=t * 9, lead=0.10 * (1 - e), bag=0)
    e = ease(t)
    return dict(R=1.0, D=0.17 + 0.5 * ease(min(1, t * 2)), tilt=math.radians(34 * (1 - ease(min(1, t * 1.8)))), spin=2.1 + t * 0.6, wave=0.03 + 0.05 * math.sin(t * math.pi), wph=9 + t * 6, lead=0.14 * math.sin(t * math.pi), bag=ease(min(1, max(0, (t - 0.2) / 0.8))))

_rng = np.random.default_rng(7)
JIT = np.stack([_rng.normal(0, 0.03, (NU + 1, NV)), _rng.normal(0, 0.035, (NU + 1, NV)), _rng.normal(0, 0.015, (NU + 1, NV))], -1)

def points(S):
    """3D points (x right, y down, z toward the viewer) of every knot, apex first"""
    P = np.zeros((NU + 1, NV, 3))
    for i in range(NU + 1):
        u = i / NU
        for j in range(NV):
            v = j / NV * 2 * math.pi + S['spin']
            jr, jv, jh = JIT[i, j]                                # each knot a little off true, the same in every frame (knotted by hand)
            v += jv * (0.6 if i else 0)
            r0 = S['R'] * RIM * (u ** 0.92) * (1 + 0.05 * u * u * math.sin(3 * v + S['wph'] * 0.7))
            h0 = S['D'] * RIM * (1 - u ** 1.5)
            # pursed, it hangs as a sack from the line: narrow at the top, full in the middle where the catch is, the
            # rim gathered in under it with its weights
            rb = RIM * (0.12 + 0.36 * math.sin(math.pi * min(1, u * 0.86)) ** 0.9) * (1 + 0.06 * math.sin(4 * v + 1.3 * i))
            hb = RIM * 1.05 * (1 - u) - RIM * 0.1 * u * u
            b = S['bag']; r = (r0 * (1 - b) + rb * b) * (1 + jr * u); h = h0 * (1 - b) + hb * b + RIM * jh * u
            h += RIM * S['wave'] * u ** 3 * math.sin(5 * v + S['wph']) + RIM * S['lead'] * u ** 4   # the rim fluttering, the weights pulling it down
            x, y, z = r * math.cos(v), -h, r * math.sin(v)
            ct, st = math.cos(S['tilt']), math.sin(S['tilt'])   # the axis tipped toward the viewer
            y, z = y * ct - z * st, y * st + z * ct
            P[i, j] = (x, y, z)
    P[:, :, 1] += (S['D'] * (1 - S['bag']) + 0.52 * S['bag']) * RIM * 0.45   # keep the net's middle at the frame's middle
    return P

def project(p):
    x, y, z = p
    return (x, y * math.cos(ELEV) - z * math.sin(ELEV), z * math.cos(ELEV) + y * math.sin(ELEV))

def frame(S, kind):
    P = points(S); Q = np.array([[project(P[i, j]) for j in range(NV)] for i in range(NU + 1)])
    imgs = {k: Image.new('RGBA', (CELL * SS, CELL * SS), (0, 0, 0, 0)) for k in ('back', 'front')}
    drw = {k: ImageDraw.Draw(imgs[k]) for k in imgs}
    c = CELL * SS / 2
    to = lambda q: (c + q[0] * SS, c + q[1] * SS)
    zmid = float(np.mean(Q[:, :, 2]))
    def seg(a, b, col, w, layer=None):
        L = layer or ('front' if (a[2] + b[2]) / 2 > zmid else 'back')
        cc = col if L == 'front' else tuple(int(v * 0.72) for v in col[:3]) + (int(col[3] * 0.7),)
        drw[L].line([to(a), to(b)], fill=cc, width=max(1, int(w * SS)))
    TW = (182, 168, 132, 215)                 # the twine, worn and sea-stained, not new                               # the twine
    # the faint body of water held in the bell, behind everything
    rim = [to(Q[NU, j]) for j in range(NV)]; apex = to(Q[0, 0])
    poly = rim + [rim[0]]
    drw['back'].polygon([apex] + rim[: NV // 2 + 1], fill=(30, 40, 44, 26)); drw['back'].polygon([apex] + rim[NV // 2:] + [rim[0]], fill=(30, 40, 44, 26))
    # diamond mesh: each knot to the next ring's knots on either side
    for i in range(NU):
        for j in range(NV):
            a = Q[i, j]
            for dj in (-1, 1):
                b = Q[i + 1, (j + dj) % NV]
                seg(a, b, TW, 1.25 if i > 1 else 0.9)
    # the brails (lines from the apex down inside to the lead line, that draw it shut)
    for j in range(0, NV, 5): seg(Q[0, 0], Q[NU, j], (150, 132, 96, 150), 0.8)
    # the lead line round the rim, thicker and darker, with its weights (and the Dragnet's floats)
    for j in range(NV): seg(Q[NU, j], Q[NU, (j + 1) % NV], (96, 82, 58, 255), 1.9)
    for j in range(NV):
        q = Q[NU, j]; L = 'front' if q[2] > zmid else 'back'; x, y = to(q)
        if kind == 'drag' and j % 4 == 0:
            r = 4.2 * SS; base = (122, 184, 216) if L == 'front' else (70, 110, 132)
            drw[L].ellipse([x - r, y - r - 2 * SS, x + r, y + r - 2 * SS], fill=base + (255,), outline=(24, 36, 44, 255), width=SS)
            drw[L].ellipse([x - r * 0.45, y - r * 0.7 - 2 * SS, x - r * 0.05, y - r * 0.3 - 2 * SS], fill=(236, 248, 255, 220))
            drw[L].line([x - r, y - 2 * SS, x + r, y - 2 * SS], fill=(60, 46, 30, 230), width=SS)
        elif j % 2 == 0:
            rx, ry = 2.3 * SS, 1.6 * SS; base = (74, 76, 78) if L == 'front' else (50, 52, 54)
            drw[L].ellipse([x - rx, y - ry + SS, x + rx, y + ry + SS], fill=base + (255,), outline=(14, 14, 14, 255), width=max(1, SS // 2))
            drw[L].ellipse([x - rx * 0.5, y - ry * 0.6 + SS, x, y + SS], fill=(150, 152, 150, 180))
    # knots, small, on the front mesh
    for i in range(2, NU + 1):
        for j in range(NV):
            q = Q[i, j]
            if q[2] > zmid: x, y = to(q); drw['front'].ellipse([x - 0.9 * SS, y - 0.9 * SS, x + 0.9 * SS, y + 0.9 * SS], fill=(186, 172, 136, 200))
    # the apex's ring, where the hand line was tied
    x, y = apex; drw['front'].ellipse([x - 3 * SS, y - 3 * SS, x + 3 * SS, y + 3 * SS], outline=(120, 104, 76, 255), width=SS)
    return {k: v.resize((CELL, CELL), Image.LANCZOS) for k, v in imgs.items()}

def bake(kind):
    seq = [('throw', i / (NT - 1)) for i in range(NT)] + [('purse', i / (NP - 1)) for i in range(NP)]
    sheets = {k: Image.new('RGBA', (CELL * len(seq), CELL), (0, 0, 0, 0)) for k in ('back', 'front')}
    for n, (ph, t) in enumerate(seq):
        F = frame(state(ph, t), kind)
        for k in sheets: sheets[k].paste(F[k], (n * CELL, 0))
    for k, im in sheets.items(): im.save(OUT / f'castnet_{kind}_{k}.png', optimize=True)
    print(kind, len(seq), 'frames')

if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    for kind in ('cast', 'drag'): bake(kind)
