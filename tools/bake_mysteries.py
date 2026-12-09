# (9.23.0) The sixteen mysteries' pictures (the pass's step 5; PLAN_V9_MASTER part 12, owner: "use and work effortfully
# on the mysteries"). Each is a hard object modelled as a height field (or a few solids), lit from the upper left as the
# game's other baked stone and steel (tools/bake_stones.py, tools/bake_chamber.py), in true colour: the game's water
# veil and light map do the rest, so in the deep they show only where a lamp falls. Seen, never pointed at.
# References: Wikimedia Commons refused this container (HTTP 429) and Openverse is not reachable from it, so none could
# be downloaded this time; each object is modelled from its well-known form (a submarine's escape hatch and its dogs, an
# observation bell, a lithographed tin toy steamer, a canister dive light, a fossil shark's tooth, a glass fishing float
# in its net) and the owner is asked for pictures where one falls short.
# Usage: python3 tools/bake_mysteries.py [name ...]   -> assets/mystery/<name>.png (PPM px to the metre)
import json, math, os, re, sys, tempfile
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from scipy import ndimage

OUT = 'assets/mystery'; os.makedirs(OUT, exist_ok=True)
PPM = 200
LIGHT = np.array([-0.55, -0.65, 0.52]); LIGHT = LIGHT / np.linalg.norm(LIGHT)

def noise(shape, scale, seed, octaves=4):
    r = np.random.default_rng(seed); out = np.zeros(shape); a = 1; tot = 0
    for o in range(octaves):
        g = r.random((max(2, int(shape[0] / scale * 2 ** o)) + 2, max(2, int(shape[1] / scale * 2 ** o)) + 2))
        out += a * ndimage.zoom(g, (shape[0] / g.shape[0] * 1.02, shape[1] / g.shape[1] * 1.02), order=3)[:shape[0], :shape[1]]; tot += a; a *= 0.5
    return out / tot

def lit(h, k=6.0, blur=0.8):
    gy, gx = np.gradient(ndimage.gaussian_filter(h, blur) * k)
    n = np.dstack([-gx, -gy, np.ones_like(h)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
    dif = np.clip((n * LIGHT).sum(2), 0, 1)
    hv = LIGHT + np.array([0, 0, 1.0]); hv /= np.linalg.norm(hv)
    spec = np.clip((n * hv).sum(2), 0, 1)
    ao = np.clip(1 - (ndimage.gaussian_filter(h, 6) - h) * 1.4, 0.45, 1)
    return dif, spec, ao

def save(name, rgb, alpha):
    out = np.zeros(rgb.shape[:2] + (4,)); out[..., :3] = rgb; out[..., 3] = np.clip(alpha, 0, 1) * 255
    Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), 'RGBA').save(f'{OUT}/{name}.png', optimize=True)
    print('baked', name, rgb.shape[1], 'x', rgb.shape[0])

def disc(H, W, cx, cy, r):
    yy, xx = np.mgrid[0:H, 0:W]; return np.hypot(xx - cx, yy - cy) <= r

def rust_flakes(col, seed, H, W, k=1.0):
    # (owner's rule: rust in a few big flaked areas and many specks, never even dots) big areas from low-frequency noise,
    # their edges broken by fine noise; specks scattered thin; each weeping a short streak downward
    big = np.clip((noise((H, W), 70, seed, 3) - 0.6) * 6, 0, 1) * (noise((H, W), 5, seed + 1, 2) > 0.35)
    specks = (noise((H, W), 2, seed + 2, 1) > 0.88) * 0.8
    r = np.clip(big + specks, 0, 1)
    weep = np.zeros((H, W))
    for s in range(1, 26, 2): weep[s:] = np.maximum(weep[s:], r[:-s] * (1 - s / 26))
    weep = ndimage.gaussian_filter(weep, (1.5, 0.5)) * (noise((1, W), 2, seed + 3, 1)[0] > 0.5)
    r = np.clip(np.maximum(r, weep * 0.6), 0, 1) * k
    col = col * (1 - r[..., None] * 0.65) + np.array([104, 54, 28]) * r[..., None] * 0.65
    return col * (0.84 + 0.24 * noise((H, W), 50, seed + 4, 3))[..., None]

def rust_and_grime(col, seed, H, W, k=1.0):
    rn = noise((H, W), 14, seed, 4)
    rust = np.clip((rn - 0.56) * 5, 0, 1) * k
    col = col * (1 - rust[..., None] * 0.6) + np.array([108, 58, 30]) * rust[..., None] * 0.6
    dirt = noise((H, W), 40, seed + 1, 3)
    return col * (0.82 + 0.28 * dirt)[..., None]

# ---------------- 1. a hatch welded shut from outside, set in the reef slope's face ----------------
def hatch():
    S = 1.9; W = H = int(S * PPM); cx, cy = W / 2, H / 2; yy, xx = np.mgrid[0:H, 0:W].astype(float)
    rr = np.hypot(xx - cx, yy - cy); ang = np.arctan2(yy - cy, xx - cx)
    rng = np.random.default_rng(31)
    # the crust round it: old reef rock grown up to the coaming, its edge ragged (noise, never a star), fading into the slope
    edge = 0.44 * W * (0.82 + 0.36 * noise((H, W), 60, 11, 3))
    rock_m = np.clip((edge - rr) / 26, 0, 1) ** 1.3
    rock_h = 0.55 * noise((H, W), 22, 1, 5) + 0.25 * noise((H, W), 5, 2, 2) + 0.3 * np.clip((edge - rr) / (0.15 * W), 0, 1)
    R0, R1, RC = 0.29 * W, 0.37 * W, 0.28 * W
    ring = np.clip(1 - np.abs(rr - (R0 + R1) / 2) / ((R1 - R0) / 2), 0, 1)
    ring_h = np.sqrt(ring) * 0.7
    cover_m = (rr <= RC).astype(float)
    cover_h = 0.35 + 0.25 * np.sqrt(np.clip(1 - (rr / RC) ** 2, 0, 1))
    # the weld: a heavy bead round the seam, each ripple a little arc, and two flat bars welded across the cover
    ripple = 0.75 + 0.25 * np.cos(ang * 180 + np.cos(ang * 7) * 2)
    bead = np.exp(-((rr - RC - 2) / 7.5) ** 2) * ripple
    bars = np.zeros((H, W)); beadb = np.zeros((H, W))
    for a in (0.6, -0.6):
        u = (xx - cx) * np.cos(a) + (yy - cy) * np.sin(a); v = -(xx - cx) * np.sin(a) + (yy - cy) * np.cos(a)
        bars = np.maximum(bars, ((np.abs(v) < 0.05 * W) & (np.abs(u) < 0.35 * W)) * 1.0)
        for e in (-1, 1):   # each bar's end welded to the coaming with its own bead
            ex, ey = cx + e * 0.34 * W * np.cos(a), cy + e * 0.34 * W * np.sin(a)
            beadb = np.maximum(beadb, np.exp(-(np.hypot(xx - ex, yy - ey) / 13) ** 2) * (0.8 + 0.2 * np.cos(np.hypot(xx - ex, yy - ey) * 1.1)))
    bars = ndimage.gaussian_filter(bars, 1.4); bead = np.maximum(bead, beadb)
    dogs = np.zeros((H, W))
    for k in range(6):
        a = k * math.pi / 3 + 0.52; dx, dy = cx + np.cos(a) * (R1 + 0.005 * W), cy + np.sin(a) * (R1 + 0.005 * W)
        q = np.clip(1 - np.maximum(np.abs((xx - dx) * np.cos(a) + (yy - dy) * np.sin(a)) / (0.05 * W), np.abs(-(xx - dx) * np.sin(a) + (yy - dy) * np.cos(a)) / (0.03 * W)), 0, 1)
        dogs = np.maximum(dogs, np.sqrt(q))
    hinge = ((np.abs(xx - (cx - R1 - 0.03 * W)) < 0.05 * W) & (np.abs(yy - cy) < 0.12 * W)).astype(float)
    hinge = ndimage.gaussian_filter(hinge, 2) + 0.4 * ((np.abs(yy - cy) < 0.13 * W) & (np.abs(xx - (cx - R1 - 0.03 * W)) < 0.012 * W))
    steelm = np.clip(ring * 3 + cover_m + dogs * 2 + hinge * 2 + bars, 0, 1)
    h = rock_h * rock_m * (1 - steelm) + ring_h + cover_m * cover_h + 0.3 * bars + 0.42 * bead + 0.35 * dogs + 0.45 * np.clip(hinge, 0, 1)
    h = h + 0.012 * noise((H, W), 4, 3, 2)
    dif, spec, ao = lit(h, 10)
    steel = np.array([98, 96, 90]); rock = np.array([112, 106, 92]) * (0.78 + 0.36 * noise((H, W), 26, 4, 3))[..., None]
    col = rock * (1 - steelm[..., None]) + steel * steelm[..., None]
    col = col * (0.86 + 0.2 * noise((H, W), 30, 12, 3))[..., None]
    # rust weeps down from every weld and dog, in streaks; the bead itself dark slag with a blue-brown heat tint
    src = np.clip(bead * 1.4 + dogs, 0, 1)
    weep = np.zeros((H, W))
    for k in range(1, 60): weep[k:] = np.maximum(weep[k:], src[:-k] * (1 - k / 60) * (noise((1, W), 3, 20, 2)[0] > 0.55))
    weep = ndimage.gaussian_filter(weep, (2, 0.6)) * steelm
    col = col * (1 - weep[..., None] * 0.55) + np.array([110, 56, 28]) * weep[..., None] * 0.55
    col = col * (1 - bead[..., None] * 0.35) + np.array([70, 62, 58]) * bead[..., None] * 0.35
    up = np.clip(-np.gradient(ndimage.gaussian_filter(h, 3))[0] * 30, 0, 1)
    silt = up * (0.5 + 0.5 * noise((H, W), 8, 5, 2)) * (1 - bead)
    col = col * (1 - silt[..., None] * 0.45) + np.array([150, 142, 120]) * silt[..., None] * 0.45
    grow = np.zeros((H, W))
    for _ in range(4):   # colonies of growth on the crust, clipped to it
        a = rng.uniform(0, 6.28); d = rng.uniform(0.39, 0.43) * W; gx0, gy0 = cx + np.cos(a) * d, cy + np.sin(a) * d
        grow = np.maximum(grow, np.clip(1 - np.hypot(xx - gx0, yy - gy0) / rng.uniform(12, 22), 0, 1) * (noise((H, W), 3, 9, 2) > 0.48))
    grow *= rock_m * (1 - steelm)
    col = col * (1 - grow[..., None] * 0.65) + np.array([140, 98, 80]) * grow[..., None] * 0.65
    col = col * (0.3 + 0.85 * dif)[..., None] * ao[..., None] + (spec ** 26 * 70 * np.clip(steelm + bead, 0, 1))[..., None]
    alpha = np.maximum(rock_m, np.clip(steelm + bead, 0, 1))
    save('hatch', col, alpha)

# ---------------- 2. an observation bell on its side, its window cracked from inside (about 2,000 m) ----------------
def bell():
    Lm, Dm = 2.5, 1.5; W, H = int((Lm + 0.5) * PPM), int((Dm + 0.45) * PPM)
    yy, xx = np.mgrid[0:H, 0:W].astype(float); rng = np.random.default_rng(42)
    R = Dm / 2 * PPM; cy = 0.12 * PPM + R; x0 = 0.25 * PPM; x1 = x0 + (Lm - Dm / 2) * PPM   # the cylinder from x0 to x1, its dome beyond
    v = (yy - cy) / R
    body = (xx >= x0) & (xx <= x1) & (np.abs(v) <= 1)
    hb = np.where(body, np.sqrt(np.clip(1 - v * v, 0, 1)), 0)
    dome_r = np.hypot((xx - x1) / R, v); dome = (xx > x1) & (dome_r <= 1)
    hd = np.where(dome, np.sqrt(np.clip(1 - dome_r ** 2, 0, 1)), 0)
    # the open end: a thick flange with its bolts, and the hatch on it, shut
    fl = (xx >= x0 - 0.09 * PPM) & (xx < x0 + 0.02 * PPM) & (np.abs(v) <= 1.08)
    hf = np.where(fl, 0.9 * np.sqrt(np.clip(1 - (v / 1.08) ** 2, 0, 1)) + 0.1, 0)
    bolts = np.zeros((H, W))
    for k in range(-7, 8):
        by = cy + k / 7.5 * R * 1.02; bx = x0 - 0.035 * PPM
        if abs(k) <= 7: bolts = np.maximum(bolts, np.clip(1 - np.hypot(xx - bx, yy - by) / 5.5, 0, 1))
    # hoops round the body (the frames it was built on) and a lifting eye on the dome
    hoops = np.zeros((H, W))
    for fx in (0.3, 0.62):
        hx = x0 + (x1 - x0) * fx; hoops = np.maximum(hoops, np.exp(-((xx - hx) / 5) ** 2) * body)
    eye_c = (x1 + R + 0.06 * PPM, cy); er = np.hypot(xx - eye_c[0], yy - eye_c[1]); eye = np.clip(1 - np.abs(er - 0.07 * PPM) / 7, 0, 1)
    # the window: a port on the side toward us, a thick ring of bolts round it, its glass dark
    px, py, pr = x0 + (x1 - x0) * 0.47, cy - 0.06 * R, 0.25 * PPM
    prr = np.hypot(xx - px, yy - py); port_ring = np.clip(1 - np.abs(prr - pr * 1.18) / (pr * 0.2), 0, 1); glass = prr < pr
    pb = np.zeros((H, W))
    for k in range(10):
        a = k * math.pi / 5; pb = np.maximum(pb, np.clip(1 - np.hypot(xx - px - np.cos(a) * pr * 1.18, yy - py - np.sin(a) * pr * 1.18) / 4.5, 0, 1))
    h = np.maximum(hb, hd) * 0.9 + hf * 0.95 + 0.15 * bolts + 0.06 * hoops + 0.25 * port_ring + 0.12 * pb + 0.3 * eye
    h = h - glass * 0.08
    h = h + 0.02 * noise((H, W), 6, 3, 2)
    mask = np.clip(body + dome + fl + (eye > 0.05) + 0.0, 0, 1).astype(float)
    dif, spec, ao = lit(h, 7)
    paint = np.array([92, 98, 94]) * (0.85 + 0.25 * noise((H, W), 30, 5, 3))[..., None]   # an old grey-green paint mostly gone to steel and rust
    col = rust_flakes(paint, 8, H, W, 1.0)
    # a faded painted band and number, a maker's or an owner's, almost gone
    band = (np.abs(xx - (x0 + (x1 - x0) * 0.82)) < 0.11 * PPM) & body
    bandk = band * np.clip((noise((H, W), 26, 33, 3) - 0.3) * 3, 0, 1) * 0.5     # a pale band worn through in patches
    col = col * (1 - bandk[..., None]) + np.array([150, 142, 120]) * bandk[..., None]
    # the glass: dark, a dull reflection; cracked from the inside: radial cracks from a white crushed point, rings round it
    ix, iy = px + 0.25 * pr, py + 0.15 * pr; ir = np.hypot(xx - ix, yy - iy); ia = np.arctan2(yy - iy, xx - ix)
    gl = np.array([14, 20, 22]) + np.array([40, 46, 46]) * np.clip((-(xx - px) - (yy - py)) / (pr * 2) + 0.2, 0, 1)[..., None] * 0.5
    cracks = np.zeros((H, W))
    for k in range(13):
        a0 = rng.uniform(0, 6.28); w = rng.uniform(0.6, 1.3)
        da = np.angle(np.exp(1j * (ia - a0 - 0.002 * ir * rng.uniform(-1, 1))))
        cracks = np.maximum(cracks, np.clip(1 - np.abs(da) * ir / w, 0, 1) * (ir < pr * rng.uniform(0.6, 1.0)))
    for rk in (0.22, 0.4, 0.63):
        cracks = np.maximum(cracks, np.clip(1 - np.abs(ir - pr * rk * (1 + 0.08 * np.sin(ia * 5))) / 0.9, 0, 1) * (np.sin(ia * 3 + rk * 9) > -0.2))
    crush = np.clip(1 - ir / (pr * 0.14), 0, 1)
    gl = gl * (1 - cracks[..., None] * 0.0) + np.array([190, 198, 196]) * cracks[..., None] * 0.55 + np.array([210, 214, 210]) * crush[..., None] * 0.7
    col = np.where(glass[..., None], gl, col)
    shade = (0.3 + 0.85 * dif)[..., None] * ao[..., None]
    col = np.where(glass[..., None], col, col * shade) + (spec ** 30 * 60 * mask)[..., None] + (spec ** 60 * 90 * glass)[..., None]
    # bedded in the ooze: a drift over its lower side, thinning to nothing at its ends, a few glass flakes on it
    xs = np.arange(W); drift = cy + R * (0.6 + 0.1 * noise((1, W), 90, 34, 2)[0] - 0.05)
    ooze = np.clip((yy - drift[None, :]) / 18, 0, 1)    # a soft drift, its top uneven, never ripples
    ozc = np.array([112, 104, 88]) * (0.8 + 0.3 * noise((H, W), 10, 6, 3))[..., None] * (0.55 + 0.5 * (1 - np.clip((yy - drift[None, :]) / 60, 0, 1)))[..., None]
    endfade = np.clip(np.minimum(xx - 0.05 * PPM, (W - 0.05 * PPM) - xx) / (0.25 * PPM), 0, 1)
    oz = ooze * endfade * (yy < cy + R * 1.12)
    col = col * (1 - oz[..., None]) + ozc * oz[..., None]
    alpha = np.maximum(mask, oz)
    save('bell', col, alpha)

# ---------------- 3. a child's tin boat on the abyssal plain (also held up as a found thing) ----------------
def tinboat():
    Wp, Hp = 1000, 560; S = 3; W, H = Wp * S, Hp * S
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    def P(pts): return [(x * S, y * S) for x, y in pts]
    # the hull: a toy steamer's, a raked bow (right), a rounded stern, its sheer rising to the bow
    hull = P([(90, 300), (880, 270), (950, 250), (905, 380), (820, 430), (180, 430), (110, 400), (80, 330)])
    d.polygon(hull, fill=(140, 52, 36, 255))                    # the lower hull, an oxide red gone dull
    d.polygon(P([(88, 300), (882, 270), (950, 250), (935, 300), (95, 340)]), fill=(206, 196, 168, 255))   # the cream strake
    d.line(P([(95, 338), (936, 298)]), fill=(40, 34, 30, 255), width=5 * S)   # the black boot line under it
    for k in range(9):   # printed portholes along the strake
        x = 170 + k * 80; y = 316 - (x - 90) * 0.036
        d.ellipse(P([(x - 11, y - 11), (x + 11, y + 11)]), fill=(58, 52, 46, 255)); d.ellipse(P([(x - 7, y - 7), (x + 7, y + 7)]), fill=(120, 128, 126, 255))
    d.polygon(P([(110, 285), (880, 256), (884, 270), (90, 300)]), fill=(120, 96, 70, 255))   # the deck's edge, lithographed planks
    # the cabin, its windows, the funnel with its band, two masts of wire, a lifeboat, a flag
    d.rectangle(P([(300, 200), (640, 262)]), fill=(204, 194, 166, 255)); d.rectangle(P([(300, 192), (650, 204)]), fill=(150, 60, 42, 255))
    for k in range(6): x = 325 + k * 52; d.rectangle(P([(x, 214), (x + 30, 240)]), fill=(50, 56, 58, 255))
    d.polygon(P([(430, 80), (500, 80), (510, 194), (420, 194)]), fill=(40, 36, 34, 255)); d.rectangle(P([(424, 110), (506, 136)]), fill=(150, 56, 40, 255))
    d.ellipse(P([(430, 70), (500, 92)]), fill=(26, 24, 22, 255))
    for mx in (220, 760): d.line(P([(mx, 270), (mx + 6, 90)]), fill=(70, 66, 60, 255), width=4 * S)
    d.line(P([(226, 96), (766, 96)]), fill=(70, 66, 60, 200), width=2 * S)
    d.polygon(P([(766, 92), (820, 104), (766, 118)]), fill=(140, 58, 40, 255))
    d.ellipse(P([(660, 232), (790, 262)]), fill=(206, 196, 168, 255)); d.line(P([(670, 244), (780, 244)]), fill=(140, 52, 36, 255), width=3 * S)
    # the clockwork key in its side, and a dent in the bow
    d.rectangle(P([(500, 360), (516, 392)]), fill=(90, 88, 82, 255)); d.ellipse(P([(476, 385), (540, 425)]), outline=(96, 94, 88, 255), width=7 * S)
    a = np.asarray(im).astype(float)
    Hh, Ww = a.shape[:2]; hm = a[..., 3] / 255
    # tin: pressed, its edges rolled; the paint chipped to grey tin and rust at every edge and corner; lit from above
    edge = hm - ndimage.minimum_filter(hm, size=9 * S)
    hh = ndimage.gaussian_filter(hm, 6 * S) + 0.3 * ndimage.gaussian_filter(edge, 2 * S)
    yfrac = (np.mgrid[0:Hh, 0:Ww][0] / Hh)
    hh = hh + 0.25 * np.clip(np.sin(np.clip((yfrac - 0.53) / 0.25, 0, 1) * math.pi), 0, 1) * hm   # the hull pressed round, below the strake
    dif, spec, ao = lit(hh, 30, 2)
    rgb = a[..., :3]
    chips = ((noise((Hh, Ww), 60 * S, 51, 3) > 0.7) & (noise((Hh, Ww), 4 * S, 55, 2) > 0.5)) | ((ndimage.gaussian_filter(edge, 3 * S) > 0.22) & (noise((Hh, Ww), 5 * S, 52, 2) > 0.55))
    tin = np.array([150, 150, 144]); rust = np.array([112, 60, 32])
    rn = noise((Hh, Ww), 10 * S, 53, 3)
    rgb = np.where(chips[..., None], np.where((rn > 0.5)[..., None], rust, tin), rgb)
    rgb = rgb * (0.82 + 0.25 * noise((Hh, Ww), 40 * S, 54, 3))[..., None]   # faded and grimy unevenly
    rgb = rgb * (0.5 + 0.6 * dif)[..., None] + (spec ** 20 * 50)[..., None] * hm[..., None]
    out = Image.fromarray(np.clip(np.dstack([rgb, a[..., 3]]), 0, 255).astype(np.uint8), 'RGBA').resize((Wp, Hp), Image.LANCZOS)
    out.save(f'{OUT}/tinboat_held.png', optimize=True); print('baked tinboat_held')
    # in the world: 0.34 m long, lying heeled over in the ooze, half its hull sunk, silt on its deck
    k = 0.34 * PPM / 1000 * 1.0; small = out.resize((int(Wp * k * 2.2), int(Hp * k * 2.2)), Image.LANCZOS).rotate(14, expand=True, resample=Image.BICUBIC)
    sa = np.asarray(small).astype(float); Hs, Ws = sa.shape[:2]
    ys, xs2 = np.mgrid[0:Hs, 0:Ws]; fl = Hs * 0.66 + 4 * noise((1, Ws), 30, 56, 2)[0][None, :]
    sunk = np.clip((ys - fl) / 7, 0, 1)                                     # sunk in the ooze: the hull fades into it softly
    sa[..., 3] = sa[..., 3] * (1 - sunk)
    up = np.clip(1 - np.abs(ys - fl) / 5, 0, 1) * (sa[..., 3] > 10)          # silt lying along the line where it goes in
    sa[..., :3] = sa[..., :3] * (1 - up[..., None] * 0.6) + np.array([112, 104, 88]) * up[..., None] * 0.6
    sa[..., :3] *= 0.85
    Image.fromarray(np.clip(sa, 0, 255).astype(np.uint8), 'RGBA').save(f'{OUT}/tinboat.png', optimize=True); print('baked tinboat', Ws, Hs)

# ---------------- 4. a diver's lamp still burning on the floor at 1,500 m ----------------
def lamp():
    Lm = 0.36; W, H = int(Lm * PPM * 2.4), int(0.16 * PPM * 2.4); S2 = PPM * 2.4
    yy, xx = np.mgrid[0:H, 0:W].astype(float); cy = H * 0.55
    r_body, r_head = 0.045 * S2, 0.062 * S2; xb0, xb1, xh1 = 0.02 * S2, 0.24 * S2, 0.33 * S2
    v_b = (yy - cy) / r_body; v_h = (yy - cy) / r_head
    body = (xx >= xb0) & (xx < xb1) & (np.abs(v_b) <= 1); head = (xx >= xb1) & (xx <= xh1) & (np.abs(v_h) <= 1)
    h = np.where(body, np.sqrt(np.clip(1 - v_b ** 2, 0, 1)), 0) + np.where(head, np.sqrt(np.clip(1 - v_h ** 2, 0, 1)), 0)
    grip = body & (np.sin(xx / (0.006 * S2)) > 0.3) & (xx > 0.06 * S2) & (xx < 0.2 * S2); h = h - 0.06 * grip
    bez = head & (xx > xh1 - 0.018 * S2); sw = (np.abs(xx - 0.215 * S2) < 0.012 * S2) & (yy < cy - r_body * 0.6) & (yy > cy - r_body * 1.25)
    h = h + 0.15 * sw
    mask = (body | head | sw).astype(float)
    dif, spec, ao = lit(h, 5)
    col = np.where(head[..., None], np.array([64, 62, 58]), np.array([46, 46, 44])) * np.ones((H, W, 1))
    col = np.where(bez[..., None], np.array([120, 118, 110]), col); col = np.where(sw[..., None], np.array([30, 30, 30]), col)
    col = rust_and_grime(col, 61, H, W, 0.25)
    col = col * (0.4 + 0.75 * dif)[..., None] + (spec ** 30 * 80 * mask)[..., None]
    lens = head & (xx > xh1 - 0.006 * S2)
    col = np.where(lens[..., None], np.array([250, 244, 222]), col)   # the lens, burning
    # its lanyard trailing on the sand
    ly = cy + 0.5 * r_body + 3 * np.sin(xx / 7.0); lan = (np.abs(yy - ly) < 1.6) & (xx < xb0) & (xx > 0)
    col = np.where(lan[..., None], np.array([60, 56, 48]), col); mask = np.maximum(mask, lan)
    save('lamp', col, mask)

# ---------------- 5. a huge tooth driven into a wreck's hull ----------------
def tooth():
    # a shark-like tooth, but far larger than any shark's (60 cm), seen flat: a broad triangle with sawn edges, its tip a
    # little bent, the enamel pale with streaks along it and darker toward the tip; its root and the band over it lost
    # inside the hull, where the steel is torn and bent back round it in petals
    W, H = int(0.9 * PPM), int(1.0 * PPM); yy, xx = np.mgrid[0:H, 0:W].astype(float)
    bx, by = 0.5 * W, 0.2 * H; Lp = 0.72 * H                     # the base's middle (in the hull) and the length
    v = (yy - by) / Lp                                           # 0 at the base, 1 at the tip
    bend = 0.06 * W * v ** 2                                     # the tip bent a little toward one side
    half = 0.4 * W * np.clip(1 - v, 0, 1) ** 0.8 * (1 - 0.12 * np.sin(np.clip(v, 0, 1) * math.pi))   # broad, its sides a little hollow toward the tip
    edgepos = np.abs(xx - bx - bend)
    saw = 3.2 * (np.abs(((yy - by) / 6.0) % 2 - 1))              # fine serrations along both edges
    crown = (v >= -0.02) & (v <= 1) & (edgepos <= half - saw)
    w = (xx - bx - bend) / np.maximum(half, 1)
    hc = np.where(crown, (1 - np.abs(w) ** 4) * 0.35 + 0.1 * (1 - v), 0)   # a flat face, only its edges falling away
    streak = 0.92 + 0.1 * np.sin((xx - bx) / 3.4 + noise((H, W), 40, 71, 2) * 3)   # streaks along it, side by side
    enamel = np.array([190, 190, 180]) * streak[..., None] * (1 - 0.3 * np.clip(v - 0.6, 0, 1) * 2.5)[..., None] * (0.88 + 0.18 * noise((H, W), 30, 72, 3))[..., None]
    # the torn hull: a hole broken into the plate, its lip jagged and bent outward, the tooth coming out of it
    yb = by + 0.03 * H + 7 * (noise((1, W), 8, 76, 2)[0][None, :] - 0.5) + 4 * np.abs(np.sin(xx / 9.0))   # the torn edge over the tooth wanders
    aa = np.arctan2(yy - by, xx - bx); rr = np.hypot(xx - bx, (yy - by) * 1.6)
    lipR = 0.4 * W * (0.62 + 0.5 * noise((1, 360), 18, 75, 2)[0][((aa + math.pi) / (2 * math.pi) * 359).astype(int)])
    tear = (rr < lipR) & ~(crown & (yy > yb))
    ht = np.where(tear, 0.45 * np.clip(1 - rr / lipR, 0, 1) ** 0.6 + 0.1 * noise((H, W), 5, 73, 2), 0)
    h = np.where(crown & (yy > yb), hc, ht)
    dif, spec, ao = lit(h, 9)
    steel = rust_flakes(np.array([80, 72, 62]) * np.ones((H, W, 1)), 74, H, W, 1.3)
    show_tooth = crown & (yy > yb)
    col = np.where(show_tooth[..., None], enamel, steel)
    col = col * (0.32 + 0.85 * dif)[..., None] * ao[..., None] + (spec ** 24 * 60 * show_tooth)[..., None]
    shk = show_tooth * np.clip(1 - (yy - yb) / (0.07 * H), 0, 1); col = col * (1 - 0.5 * shk[..., None])   # the lip's shade on the tooth, fading down from the torn edge
    fresh = tear & (np.abs(rr - lipR) < 3.5)
    col = np.where(fresh[..., None], np.array([132, 72, 38]), col)
    alpha = np.clip(show_tooth + tear * np.clip((lipR - rr) / 4, 0, 1), 0, 1)
    save('tooth', col, alpha)

# ---------------- 6. an old glass float in its net, at the surface, a rope from it into the dark ----------------
def gfloat():
    D = 0.34 * PPM * 2; W = H = int(D * 1.25); cx, cy, R = W / 2, H / 2, D / 2
    yy, xx = np.mgrid[0:H, 0:W].astype(float); rr = np.hypot(xx - cx, yy - cy); ball = rr <= R
    z = np.sqrt(np.clip(1 - (rr / R) ** 2, 0, 1)); nxx, nyy = (xx - cx) / R, (yy - cy) / R
    dif = np.clip(nxx * LIGHT[0] + nyy * LIGHT[1] + z * LIGHT[2], 0, 1)
    glass = np.array([44, 74, 58]) * (0.55 + 0.55 * (1 - z))[..., None] + np.array([30, 50, 40]) * dif[..., None] * 0.6   # bottle green, its rim thicker
    hl = np.exp(-(((xx - cx + 0.38 * R) / (0.14 * R)) ** 2 + ((yy - cy + 0.42 * R) / (0.09 * R)) ** 2)) * 0.9
    glass = glass + np.array([220, 236, 226]) * hl[..., None]
    # the net round it: tarred rope in diamonds over the ball, knots at the crossings, barnacles low on it
    lon = np.arcsin(np.clip(nxx / np.maximum(np.sqrt(np.clip(1 - nyy ** 2, 1e-4, 1)), 1e-4), -1, 1))   # longitude on the near side
    mer = np.zeros_like(rr, bool)
    for L0 in (-1.0, -0.33, 0.33, 1.0): mer |= np.abs(lon - L0) * np.sqrt(np.clip(1 - nyy ** 2, 0, 1)) < 0.045
    ring = np.abs(nyy - 0.05) < 0.05
    net = ball & (mer | ring)
    col = np.where(net[..., None], np.array([46, 38, 30]) * (0.6 + 0.6 * dif)[..., None], glass)
    barn = ball & (nyy > 0.5) & (noise((H, W), 14, 81, 2) > 0.62) & (noise((H, W), 2, 82, 1) > 0.4)   # a few clusters low on it
    col = np.where(barn[..., None], np.array([176, 170, 150]) * (0.6 + 0.5 * dif)[..., None], col)
    knot = (rr < R * 0.14) & (yy > cy) | ((np.abs(xx - cx) < 3) & (yy > cy + R * 0.9) & (yy < cy + R * 1.18))
    col = np.where(knot[..., None], np.array([40, 34, 28]), col)
    save('float', col, (ball | knot).astype(float))

# ---------------- 7. small carved stones for the ring on the shelf, each one sign the door has ----------------
def ringstones():
    HG = json.loads(re.search(r'export const HG = (\{.*?\});', open('js/hiero.js').read()).group(1))
    from fontTools.ttLib import TTFont
    tmp = os.path.join(tempfile.gettempdir(), 'hiero_bake.ttf'); f = TTFont('assets/fonts/hiero.woff2'); f.flavor = None; f.save(tmp)
    names = [n for n in ['ankh', 'wedjat', 'nun', 'sun', 'djed', 'water', 'boat'] if n in HG]
    font = ImageFont.truetype(tmp, 92)
    for i, nm in enumerate(names):
        # (upright: from the side a ring is seen as a row, so each is a small standing stone, taller than wide, set
        # deliberately, the sign cut deep enough to read; pale limestone, darker where it stood in the sand)
        rng = np.random.default_rng(100 + i); W, H = 150, 200
        yy, xx = np.mgrid[0:H, 0:W].astype(float); cx, cy = W / 2, H / 2 + 6
        wob = 1 + 0.08 * (noise((H, W), 40, 110 + i, 2) - 0.5)
        rr = np.hypot((xx - cx) / (0.4 * W), (yy - cy) / (0.46 * H)) / wob
        top = np.clip((rr - 0.9) * -12, 0, 1)
        m = np.clip((1 - rr) * 14, 0, 1)
        g = Image.new('L', (W, H), 0); ImageDraw.Draw(g).text((cx, cy - 10), HG[nm], font=font, fill=255, anchor='mm')
        sign = ndimage.gaussian_filter(np.asarray(g).astype(float) / 255, 1.0) * (noise((H, W), 12, 120 + i, 2) > 0.2)
        h = 0.6 * np.sqrt(np.clip(1 - rr ** 2, 0, 1)) + 0.1 * noise((H, W), 12, 130 + i, 3) - 0.6 * sign
        dif, spec, ao = lit(h * m, 6)
        stone = np.array([200, 190, 166]) * (0.86 + 0.22 * noise((H, W), 22, 140 + i, 3))[..., None] * (1 - 0.55 * sign[..., None])
        low = np.clip((yy - cy - 30) / 50, 0, 1); stone = stone * (1 - 0.35 * low[..., None])
        col = stone * (0.5 + 0.6 * dif)[..., None] * np.clip(ao + 0.2, 0, 1)[..., None]
        save(f'ring{i}', col, m)

# ---------------- 8. a tally scratched into the Old One's cave wall, its last group unfinished ----------------
def tally():
    W, H = int(1.1 * PPM), int(0.55 * PPM); yy, xx = np.mgrid[0:H, 0:W].astype(float); rng = np.random.default_rng(91)
    cut = np.zeros((H, W)); im = Image.new('L', (W, H), 0); d = ImageDraw.Draw(im)
    gx, gy = 12, 14; groups = 17
    for gidx in range(groups):
        row, colm = divmod(gidx, 6); ox = gx + colm * 34 + rng.normal(0, 2); oy = gy + row * 34 + rng.normal(0, 2)
        n = 5 if gidx < groups - 1 else 3
        for s in range(min(n, 4)):
            x0 = ox + s * 6 + rng.normal(0, 0.8); d.line((x0, oy + rng.normal(0, 1), x0 + rng.normal(0, 1.5), oy + 24 + rng.normal(0, 1.5)), fill=255, width=2)
        if n == 5: d.line((ox - 4, oy + 18 + rng.normal(0, 2), ox + 26, oy + 6 + rng.normal(0, 2)), fill=255, width=2)
    cut = ndimage.gaussian_filter(np.asarray(im).astype(float) / 255, 0.7)
    # incised: a groove lit on its lower lip, shadowed on its upper; the stone round it scuffed paler
    h = -cut
    dif, spec, ao = lit(h, 4, 0.5)
    pale = np.array([150, 146, 136]); col = pale * (0.45 + 0.75 * dif)[..., None]
    scuff = np.clip(ndimage.gaussian_filter(cut, 6) * 3, 0, 1) * 0.35
    alpha = np.clip(cut * 1.2 + scuff, 0, 1) * (0.85 + 0.15 * noise((H, W), 6, 92, 2))
    save('tally', col, alpha)

# ---------------- 9. a submarine crushed by the deep, like the first one, its name painted out ----------------
def crushed():
    # the game's own Б-7 (tools/bake_crushed_sub.cjs draws it with its painter and says where its number is), crushed
    # where the deep took it: the hull pressed toward its axis between the frames, in folds, most in its middle; dark
    # creases where the plating buckled; the sphere under it stove in; the number painted out by hand with a rough slab
    # of dark paint before it went down (so nobody would know which); rust in flakes, silt on every upper face; bedded
    src = Image.open('tools/mystery_src/b7.png').convert('RGBA'); a = np.asarray(src).astype(float); H0, W0 = a.shape[:2]
    info = json.load(open('tools/mystery_src/b7.json'))[0]
    yy, xx = np.mgrid[0:H0, 0:W0].astype(float); axis, Rh = 286, 120   # the hull's axis and half-height in the painter's picture (measured)
    u = (xx - 700) / 500                                   # -1 stern .. 1 bow (the painter's 100 units = Lp 1000 px)
    # the frames hold (the painter's rivet lines, every 0.16 of the hull); the plating between them dishes in, the bays
    # in the middle most, the top more than the belly (it lay on its belly when it went)
    frames = np.array([-0.62, -0.46, -0.3, -0.14, 0.02, 0.18, 0.34, 0.5, 0.66])
    df = np.min(np.abs(u[..., None] - frames[None, None, :]), axis=2)
    bay = np.clip(df / 0.08, 0, 1) ** 2 * (3 - 2 * np.clip(df / 0.08, 0, 1))   # wide shallow dishes, the frames rounded ridges
    whole = np.exp(-((u - 0.05) / 0.6) ** 2)
    side = np.where(yy < axis, 1.0, 0.55)
    crushk = np.clip(0.05 + 0.17 * whole * bay * side + 0.07 * whole, 0, 0.4)
    rel = yy - axis; inside = np.abs(rel) < Rh * (1 - crushk)
    # in the hull the plating is pulled toward the axis; above and below it (the tower, the rail, the sphere) the parts
    # move rigidly with the hull's surface, so they are not stretched
    sy = np.where(inside, axis + rel / (1 - crushk), yy + np.sign(rel) * Rh * crushk)
    sx = xx.copy()
    b = np.zeros_like(a)
    for c in range(4): b[..., c] = ndimage.map_coordinates(a[..., c], [sy, sx], order=1, mode='constant')
    # the number: a rough slab of darker paint over where it was, brushed sideways, its edges ragged
    nx0, nw = info['x'] - info['w'] / 2 - 14, info['w'] + 28; ny = axis + (info['y'] - 16 - axis) * (1 - crushk[int(axis), int(info['x'])])
    brush = (np.abs(xx - (nx0 + nw / 2)) < nw / 2 + 6 * noise((H0, W0), 6, 201, 2)) & (np.abs(yy - ny) < 30 + 8 * noise((H0, W0), 5, 202, 2))
    strokes = 0.85 + 0.2 * np.sin(yy / 2.6 + noise((H0, W0), 30, 203, 2) * 3)
    b[..., :3] = np.where((brush & (b[..., 3] > 40))[..., None], np.array([46, 50, 44]) * strokes[..., None], b[..., :3])
    al = b[..., 3] / 255
    # creases: where the crush folds, dark lines across the hull; the hull's light kept from the painter
    fold = np.clip(np.abs(np.gradient(crushk, axis=1)) * 70, 0, 0.6) * whole * al   # the bays' edges, where the plate bends over the frame
    b[..., :3] = b[..., :3] * (1 - 0.55 * fold[..., None])
    b[..., :3] = rust_flakes(b[..., :3], 204, H0, W0, 1.2)
    b[..., :3] *= 0.86
    # silt on its upper faces, and the ooze it lies in
    top = np.clip(al - np.roll(al, 6, axis=0), 0, 1); top = ndimage.gaussian_filter(top, 2)
    b[..., :3] = b[..., :3] * (1 - 0.5 * top[..., None]) + np.array([150, 142, 122]) * 0.5 * top[..., None]
    rows = np.where(al.max(1) > 0.1)[0]; cols = np.where(al.max(0) > 0.1)[0]
    y0c, y1c, x0c, x1c = rows[0] - 10, rows[-1] + 30, cols[0] - 30, cols[-1] + 30
    b = b[y0c:y1c, x0c:x1c]; Hc, Wc = b.shape[:2]
    im = Image.fromarray(np.clip(b, 0, 255).astype(np.uint8), 'RGBA').rotate(-4, expand=True, resample=Image.BICUBIC)
    # to the world's scale: the Б-7 is 9 m long (its painter's Lp), at PPM
    k = 9 * 120 / 1000; im = im.resize(   # (120 px a metre: a big picture)
(int(im.width * k), int(im.height * k)), Image.LANCZOS)
    c = np.asarray(im).astype(float); Hc, Wc = c.shape[:2]; ys, xs = np.mgrid[0:Hc, 0:Wc]
    fl = Hc * 0.8 + 5 * noise((1, Wc), 40, 205, 2)[0][None, :]
    sunk = np.clip((ys - fl) / 10, 0, 1)
    c[..., 3] = c[..., 3] * (1 - sunk)
    lip = np.clip(1 - np.abs(ys - fl) / 6, 0, 1) * (c[..., 3] > 10)
    c[..., :3] = c[..., :3] * (1 - lip[..., None] * 0.6) + np.array([112, 104, 88]) * lip[..., None] * 0.6
    Image.fromarray(np.clip(c, 0, 255).astype(np.uint8), 'RGBA').save(f'{OUT}/crushed.webp', quality=86, method=6); print('baked crushed', Wc, Hc)

# ---------------- 10. a photograph in the cabin: Margaret young, a man beside her, his face torn away ----------------
def photo():
    # two of the owner's portraits made into one old print: Margaret (her own painting, her grey hair taken dark and her
    # lines softened, so she is young in it) and a man facing her (a body from the cast, mirrored). The print's upper
    # right corner is torn off, the tear running through his neck: his face is gone with the missing piece, the paper's
    # white core showing along the tear. Sepia, grain, a crease, faint tide marks, the border worn and the corners
    # rounded with handling. Shown as a found thing, without words, and small on the cabin's wall.
    Wp, Hp = 520, 400; B = 22; sw, sh = Wp - 2 * B, Hp - 2 * B
    yy0, xx0 = np.mgrid[0:sh, 0:sw]
    bg = np.zeros((sh, sw, 4)); bg[..., 3] = 255
    bg[..., :3] = (128 + 48 * (1 - yy0 / sh) + 14 * noise((sh, sw), 40, 301, 3))[..., None]   # a pale sky, a harbour wall below
    wall = yy0 > sh * 0.66 + 6 * np.sin(xx0 / 40.0)
    bg[..., :3] = np.where(wall[..., None], bg[..., :3] * 0.58, bg[..., :3])
    scene = Image.fromarray(np.clip(bg, 0, 255).astype(np.uint8), 'RGBA')
    m = Image.open('assets/people/margaret.png').convert('RGBA'); ma = np.asarray(m).astype(float)
    r, g, b = ma[..., 0], ma[..., 1], ma[..., 2]; L = (r + g + b) / 3; mx = np.max(ma[..., :3], 2); sat = (mx - np.min(ma[..., :3], 2)) / np.maximum(1, mx)
    hy = np.mgrid[0:ma.shape[0], 0:ma.shape[1]][0] / ma.shape[0]
    skin = (r > g + 12) & (g > b) & (sat > 0.18)
    # (her hair is left as painted: taking it dark left the face blotched; a young Margaret is asked of the owner)
    soft = np.dstack([ndimage.gaussian_filter(ma[..., c], 2.0) for c in range(3)])
    fm = ndimage.gaussian_filter(skin.astype(float), 3)
    ma[..., :3] = ma[..., :3] * (1 - 0.5 * fm[..., None]) + soft * 0.5 * fm[..., None]
    m2 = Image.fromarray(np.clip(ma, 0, 255).astype(np.uint8), 'RGBA'); m2 = m2.resize((int(m2.width * 0.62), int(m2.height * 0.62)), Image.LANCZOS)
    man = Image.open('assets/people/tomas.png').convert('RGBA').transpose(Image.FLIP_LEFT_RIGHT)
    man = man.resize((int(man.width * 0.68), int(man.height * 0.68)), Image.LANCZOS)
    mxp = sw - man.width + 16
    scene.alpha_composite(man, (mxp, sh - man.height + 14))
    scene.alpha_composite(m2, (-6, sh - m2.height + 14))
    s = np.asarray(scene).astype(float)[..., :3]
    Ls = s.mean(2); Ls = (Ls - Ls.min()) / (Ls.max() - Ls.min() + 1e-6); Ls = np.clip(0.12 + Ls * 0.86, 0, 1) ** 0.92
    sep = np.dstack([Ls * 232, Ls * 206, Ls * 164]) + 12 * (noise((sh, sw), 2, 302, 1) - 0.5)[..., None]
    card = np.zeros((Hp, Wp, 3)); card[B:B + sh, B:B + sw] = sep
    yy, xx = np.mgrid[0:Hp, 0:Wp].astype(float)
    border = ~((yy >= B) & (yy < B + sh) & (xx >= B) & (xx < B + sw)); card[border] = np.array([222, 214, 192])
    tide = np.clip(1 - np.abs(noise((Hp, Wp), 70, 303, 2) - 0.6) * 60, 0, 1) * 0.35       # faint tide rings, not blots
    card = card * (1 - 0.12 * np.clip((noise((Hp, Wp), 70, 303, 2) - 0.6) * 5, 0, 1)[..., None]) - 26 * tide[..., None]
    crease = np.exp(-((yy - (0.6 * Hp + 0.08 * (xx - Wp / 2))) / 1.5) ** 2)
    card = card + 26 * crease[..., None] * (noise((Hp, Wp), 3, 304, 1) > 0.3)[..., None] - 16 * np.roll(crease, 2, 0)[..., None]
    edge = np.clip(1 - np.minimum.reduce([xx, Wp - 1 - xx, yy, Hp - 1 - yy]) / 40, 0, 1)
    card = card * (1 - 0.16 * edge[..., None]) + np.array([30, 22, 0]) * edge[..., None] * 0.4
    # the tear: a jagged line from the top edge down to his neck and out at the right edge; the corner beyond it is gone,
    # the paper's white core showing along the line
    neck_x, neck_y = B + mxp + man.width * 0.24, B + sh - man.height + 14 + man.height * 0.52   # mirrored, his face is at his picture's left
    rng = np.random.default_rng(308); path = []
    for (a, b, n) in (((B + mxp - 62, -4), (neck_x, neck_y), 14), ((neck_x, neck_y), (Wp + 4, neck_y + 36), 12)):
        for k in range(n):
            q = k / n; px = a[0] + (b[0] - a[0]) * q; py = a[1] + (b[1] - a[1]) * q
            dx, dy = b[0] - a[0], b[1] - a[1]; L = math.hypot(dx, dy); path.append((px - dy / L * rng.normal(0, 3.5), py + dx / L * rng.normal(0, 3.5)))
    path.append((Wp + 4, neck_y + 36))
    gm = Image.new('L', (Wp, Hp), 0); ImageDraw.Draw(gm).polygon(path + [(Wp + 4, -4)], fill=255)
    gone = np.asarray(gm) > 127
    core = ndimage.binary_dilation(gone, iterations=3) & ~gone
    card = np.where(core[..., None], np.array([242, 238, 226]) * (0.92 + 0.08 * noise((Hp, Wp), 1.5, 306, 1))[..., None], card)
    alpha = np.where(gone, 0.0, 1.0)
    cr = 16
    for (cx0, cy0) in ((cr, cr), (Wp - cr, cr), (cr, Hp - cr), (Wp - cr, Hp - cr)):
        q = ((xx - cx0) * np.sign(cx0 - Wp / 2) > 0) & ((yy - cy0) * np.sign(cy0 - Hp / 2) > 0)
        alpha = np.where(q & (np.hypot(xx - cx0, yy - cy0) > cr), 0, alpha)
    out = np.dstack([np.clip(card, 0, 255), alpha * 255]).astype(np.uint8)
    Image.fromarray(out, 'RGBA').save(f'{OUT}/photo.png', optimize=True); print('baked photo')

# ---------------- 11. a blanking plate welded over Station 7's second collar ----------------
def blank():
    # a disc of plate over the hatch of a collar nobody uses, a ring of bolts and then a weld all round as well (whoever
    # closed it did not mean it to be opened), a stencilled line on it painted over
    D = 1.3; W = H = int(D * PPM * 0.75); cx = cy = W / 2; R = W * 0.46
    yy, xx = np.mgrid[0:H, 0:W].astype(float); rr = np.hypot(xx - cx, yy - cy); ang = np.arctan2(yy - cy, xx - cx)
    plate = rr <= R
    h = np.where(plate, 0.3 + 0.08 * np.sqrt(np.clip(1 - (rr / R) ** 2, 0, 1)), 0)
    bolts = np.zeros((H, W))
    for k in range(16):
        a = k * math.pi / 8; bolts = np.maximum(bolts, np.clip(1 - np.hypot(xx - cx - np.cos(a) * R * 0.86, yy - cy - np.sin(a) * R * 0.86) / 5.5, 0, 1))
    bead = np.exp(-((rr - R) / 4.2) ** 2) * (0.75 + 0.25 * np.cos(ang * 160 + np.cos(ang * 9) * 2))
    h = h + 0.25 * np.sqrt(bolts) + 0.3 * bead
    dif, spec, ao = lit(h, 9)
    col = rust_flakes(np.array([104, 102, 96]) * np.ones((H, W, 1)), 401, H, W, 0.9)
    band = plate & (np.abs(yy - cy) < 0.09 * W) & (np.abs(xx - cx) < 0.32 * W)
    col = np.where(band[..., None], col * 0.55 + np.array([60, 58, 52]) * 0.45, col)   # a line of stencil, painted over
    col = col * (1 - bead[..., None] * 0.3) + np.array([62, 58, 54]) * bead[..., None] * 0.3
    col = col * (0.3 + 0.85 * dif)[..., None] * ao[..., None] + (spec ** 26 * 60)[..., None] * plate[..., None]
    save('blank', col, np.clip(plate + bead, 0, 1))

ALL = {'hatch': hatch, 'bell': bell, 'tinboat': tinboat, 'lamp': lamp, 'tooth': tooth, 'float': gfloat, 'ringstones': ringstones, 'tally': tally, 'crushed': crushed, 'photo': photo, 'blank': blank}
if __name__ == '__main__':
    for n in (sys.argv[1:] or ALL.keys()): ALL[n]()
