# (10.10.0, owner: money is coins; then, of the first coin: "the coin design needs improving i feel. just a simple
# hatchetfish perhaps dark or something is good should look rusty and old, no circle or line") The money's coin: an
# old hand-struck coin, not quite round, its metal gone dark brown with rust in uneven patches and pits, a worn rim, and
# on its face only the hatchetfish of the loading screen (assets/loading/hatchetfish.png), struck in and dark, its eye a
# small boss: no cartouche, no ring, no bar, no beads. Lit from the upper left as a height field.
#   python3 tools/bake_money.py   -> assets/ui/coin/money.png (one coin, the mark that stands where "$" stood) and
#                                    money_stack.png (a small stack, for the HUD's belly and wherever money is pictured)
import os
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
N = 256; yy, xx = np.mgrid[0:N, 0:N].astype(float)
def noise(cell, seed, oct=3):
    r = np.random.default_rng(seed); out = np.zeros((N, N)); amp = 1.0; tot = 0
    for o in range(oct):
        n = max(2, int(N / cell * 2 ** o) + 2); out += amp * ndimage.zoom(r.random((n, n)), N / (n - 1), order=3)[:N, :N]; tot += amp; amp *= 0.5
    return out / tot
# (10.26.0, owner: "the hatchetfish outline makes it look hollow": at a letter's size the dark struck-in fish was a hole in
# the face) FACE says what is on the coin: 'plain' nothing but worn metal inside its rim; 'stud' a small raised boss;
# 'raised' the hatchetfish standing proud of the face in the coin's own gold (never dark); 'fish' the old struck-in one.
# (10.26.2, owner: "i like this coin design best": the fish standing proud in the coin's own gold)
FACE = os.environ.get('FACE', 'raised'); OUTP = os.environ.get('OUT', 'assets/ui/coin')
def coin(seed):
    rg = np.random.default_rng(seed); th = np.arctan2(yy - 128, xx - 128); rr = np.hypot(xx - 128, yy - 128)
    R = 112 + 2.6 * np.sin(th * 3 + rg.uniform(0, 6)) + 1.6 * np.sin(th * 7 + rg.uniform(0, 6)) + 1.1 * np.sin(th * 13 + rg.uniform(0, 6))      # hand-struck: not quite round
    disc = np.clip((R - rr) / 1.5, 0, 1)
    n1, n2, n3 = noise(46, seed + 1), noise(12, seed + 2), noise(3, seed + 3, 2)
    src = Image.open('assets/loading/hatchetfish.png').convert('RGBA'); fw = 150; fh = round(src.height * fw / src.width)
    al = np.zeros((N, N)); ox, oy = (N - fw) // 2 + 2, (N - fh) // 2; al[oy:oy + fh, ox:ox + fw] = np.asarray(src.resize((fw, fh), Image.LANCZOS)).astype(float)[..., 3] / 255
    fish = ndimage.gaussian_filter(al, 1.2); ex, ey = ox + fw * 0.823, oy + fh * 0.262; eye = np.exp(-((xx - ex) ** 2 + (yy - ey) ** 2) / (2 * 3.4 ** 2))
    rim = np.clip((rr - (R - 19)) / 6, 0, 1) * disc                                                                                                   # the rim, worn down in places
    pits = np.clip((n3 - 0.68) * 6, 0, 1) * np.clip((n2 - 0.42) * 4, 0, 1)
    stud = np.exp(-(rr / 26.0) ** 4) if FACE == 'stud' else 0
    if FACE == 'fish': mark = -fish * 2.6 + eye * 2.2
    elif FACE == 'raised': mark = ndimage.gaussian_filter(al, 2.2) * 2.4 - eye * 1.6
    elif FACE == 'stud': mark = stud * 2.6
    else: mark = 0
    H = rim * 4.2 * (0.75 + 0.5 * n1) + mark + (n2 - 0.5) * 1.2 + (n3 - 0.5) * 0.35 - pits * 1.2 - (1 - disc) * 6
    gy, gx = np.gradient(ndimage.gaussian_filter(H, 0.9)); lit = np.clip(0.92 - gx * 0.34 - gy * 0.38, 0.3, 1.6)
    base = np.array([0.64, 0.465, 0.17]); rust = np.array([0.40, 0.27, 0.15]); dark = np.array([0.10, 0.07, 0.04]); pale = np.array([0.96, 0.86, 0.55])      # (10.15.0, owner: "a bit too dim") old worn gold, its rust in patches: bright enough to read as a coin at the size of a letter      # bright enough to read at icon size on a dark board
    rk = np.clip((n1 - 0.56) * 3.2 + (n2 - 0.5) * 1.2, 0, 1)                                                                                           # rust in a few broad uneven patches
    col = base[None, None] * (1 - rk[..., None]) + rust[None, None] * rk[..., None]
    col = col * (0.93 + 0.14 * n3[..., None]) + pale[None, None] * (rim * (0.08 + np.clip((n2 - 0.4) * 3, 0, 1) * 0.12))[..., None]                               # the rim's high places rubbed paler
    fk = np.clip(fish * 1.25 - eye * 0.9, 0, 1) * (1 if FACE == 'fish' else 0); col = col * (1 - fk[..., None] * 0.9) + dark[None, None] * fk[..., None] * 0.9
    if FACE == 'raised': col = col + pale[None, None] * (ndimage.gaussian_filter(al, 1.6) * 0.16)[..., None]
    if FACE == 'stud': col = col + pale[None, None] * (stud * 0.14)[..., None]
    rec = np.clip(ndimage.gaussian_filter(fish, 5) * 1.6 - fish, 0, 1) * (1 if FACE == 'fish' else 0)                                                                                  # (10.17.5, owner: "the color looks a bit off") antique gold: dark and warm in the hollow round the fish, rubbed pale only on the rim and the high places
    # (10.26.2, owner: "the edges need to be less bright and the middle should be a bit brighter") the face is read from its middle:
    # the rim is held down and the middle lifted, so the coin is not an outline
    mid = np.exp(-(rr / 78.0) ** 2)
    col = col * (1 - 0.34 * rec[..., None]) * (1 - pits[..., None] * 0.6) * lit[..., None] * (1 - 0.3 * rim[..., None]) * (0.96 + 0.2 * mid[..., None])
    return np.dstack([np.clip(col, 0, 1), disc])
def put(dst, src, x, y):
    h, w = src.shape[:2]; a = src[..., 3:4]; dst[y:y + h, x:x + w, :3] = dst[y:y + h, x:x + w, :3] * (1 - a) + src[..., :3] * a; dst[y:y + h, x:x + w, 3:4] = np.maximum(dst[y:y + h, x:x + w, 3:4], a)
def save(a, path, size):
    im = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8), 'RGBA'); bb = im.getbbox(); im = im.crop(bb); s = max(im.size); sq = Image.new('RGBA', (s, s), (0, 0, 0, 0)); sq.alpha_composite(im, ((s - im.width) // 2, (s - im.height) // 2)); sq.resize((size, size), Image.LANCZOS).save(path, optimize=True)
os.makedirs(OUTP, exist_ok=True)
c = coin(5)
# (10.15.0, owner: "head-on doesn't really look like a coin. I like Vampire's Fall Origins examples of a coin") one coin,
# turned three-quarter: its face narrowed as a disc is when turned, and its thick edge showing down one side, milled,
# lit at its top and dark at its foot; leaning a little. A coin is known by its edge.
def turned(cn, k=0.74, thick=30, lean=-11):
    face = Image.fromarray((np.clip(cn, 0, 1) * 255).astype(np.uint8), 'RGBA').resize((int(N * k), N), Image.LANCZOS); fa = np.asarray(face).astype(float) / 255
    out = np.zeros((N + 40, int(N * k) + thick + 40, 4)); h = fa.shape[0]; rows = np.arange(h)[:, None]
    for d in range(thick, 0, -1):                                                                  # the edge: the face's own outline set off to the right, a step at a time
        e = fa.copy(); mill = 0.8 + 0.2 * np.sin(rows * 0.9); shade = (0.98 - 0.5 * rows / h) * mill * (0.62 + 0.38 * (d / thick))
        e[..., :3] = np.array([0.47, 0.335, 0.125])[None, None] * shade[..., None]; put(out, e, 20 + d, 20)
    put(out, fa, 20, 20)
    im = Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8), 'RGBA').rotate(lean, resample=Image.BICUBIC, expand=True); return np.asarray(im).astype(float) / 255
# a small stack lying flat (each coin squashed, its edge under it), and one leaning on it face on
def flat(cn, k=0.36):
    im = Image.fromarray((np.clip(cn, 0, 1) * 255).astype(np.uint8), 'RGBA').resize((N, int(N * k)), Image.LANCZOS); return np.asarray(im).astype(float) / 255
st = np.zeros((380, 400, 4))
for i, sd in enumerate((11, 17, 23, 29)):
    f = flat(coin(sd)); e = f.copy(); e[..., :3] *= 0.4; x = 128 + int(np.random.default_rng(sd).uniform(-7, 7)); y = 262 - i * 24
    for d in range(16, 0, -2): put(st, e, x, y + d)
    put(st, f, x, y)
lean = np.asarray(Image.fromarray((np.clip(c, 0, 1) * 255).astype(np.uint8), 'RGBA').resize((210, 210), Image.LANCZOS)).astype(float) / 255; le = lean.copy(); le[..., :3] *= 0.42
put(st, le, 12, 70); put(st, lean, 12, 62)
save(st, OUTP + '/money_stack.png', 160)
print('money baked')
# (10.17.1, owner: the one turned coin "just looks like an oval coin... I like the coin symbol where it's 1 coin and then 2
# coins sitting, like the Vampire... version") the money's mark: two coins lying one on the other, each with its edge
# under it, and one standing against them, its face to the viewer and its milled edge showing. Read at a letter's size.
# (10.17.3, the owner's picture of Vampire's Fall's coin mark: two thick coins seen from above, one lying, the other
# tipped up against it) two coins and no more: one lying, a broad oval with its thick edge under it; the other leaning
# on it, the same oval tipped up at one end. Bold and compact, so it reads at a letter's size. (Before: one coin
# standing over two lying, 10.17.1-10.17.2, "a bit like a can of something".)
def lying(sd, k, thick):
    f = flat(coin(sd), k); e = f.copy(); h = f.shape[0]; out = np.zeros((h + thick + 4, N, 4))
    for d in range(thick, 0, -1):
        ee = e.copy(); ee[..., :3] = np.array([0.47, 0.335, 0.125])[None, None] * (0.5 + 0.55 * (1 - d / thick) ** 1.5) * (0.88 + 0.12 * np.sin(np.arange(N)[None, :, None] * 0.8 + 0.6 * np.sin(np.arange(N)[None, :, None] * 0.07))); put(out, ee, 0, d)
    put(out, f, 0, 0); return out
mk = np.zeros((420, 420, 4))
put(mk, lying(23, 0.5, 30), 96, 196)                                                                      # the one lying
# (10.17.5, owner: "the coins look too seperated") it rests on the other's face, half over it: one small pile, never two ovals side by side
up = Image.fromarray((np.clip(lying(5, 0.6, 30), 0, 1) * 255).astype(np.uint8), 'RGBA').rotate(24, resample=Image.BICUBIC, expand=True)
# (10.26.2, owner: "it should kind of fuzz into the second coin eg not being this clear") the tipped coin throws a soft shade on
# the one under it and its own outline is feathered there, so the two are one small pile and not two cut-outs
upa = np.asarray(up).astype(float) / 255
sh = np.zeros((420, 420)); h_, w_ = upa.shape[:2]; sh[78 + 8:78 + 8 + h_, 40 + 5:40 + 5 + w_] = upa[..., 3][:420 - 86, :420 - 45] if (h_ > 420 - 86 or w_ > 420 - 45) else upa[..., 3]
sh = ndimage.gaussian_filter(sh, 11); mk[..., :3] *= (1 - 0.5 * sh)[..., None]
upa[..., 3] = np.clip(ndimage.gaussian_filter(upa[..., 3], 2.6) * 1.08 - 0.04, 0, 1) * (upa[..., 3] > 0.02)
put(mk, upa, 40, 78)                                                                                      # the one tipped up against it
save(mk, OUTP + '/money.png', 128)
print('mark baked')
