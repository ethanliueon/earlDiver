# (9.17.0, owner: the temple's walls painted by ChatGPT from the mural pack; "lit up... cool... a bit of color") Finishes
# each painted wall the same way, so ten pictures read as one tomb: the game's own hieroglyphs painted into the empty
# columns (tools/mural/columns.json; signs chosen for meaning, in the murals' blue, green, red and black with a thin dark
# outline, as painted tomb texts are), ChatGPT's mottled plaster calmed, the paint faded a little, the mould spots of
# Tutankhamun's chamber in a few patches, plaster fallen away to the cool limestone behind in ragged scars (more low on
# the wall), damp at the foot, a few fine cracks, and the same cool water tint as the stone round them
# (tools/egypt_relief.py water). Then sized to its wall: 100 px to the metre inside, 64 on the temple's front.
# Usage: python3 tools/mural/age.py -> assets/temple/murals/<wall>.webp
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage
sys.path.insert(0, 'tools')
import egypt_relief as ER

SRC, OUT = 'docs/v9_record/mural_back', 'assets/temple/murals'
SIZE = {  # metres on the wall, and pixels to the metre
 '01_corridor_procession': (7.5, 5.0, 100), '02_corridor_sunboat': (7.5, 5.0, 100), '03_corridor_fields': (7.5, 5.0, 100),
 '04_chamber_gods': (11.25, 7.5, 100),
 '05_hall_judgement': (13.2, 8.8, 100), '06_hall_winged': (13.2, 8.8, 100), '07_facade_god': (9.4, 14.1, 64), '08_facade_king': (9.4, 14.1, 64)}
# the texts: an offering formula ("an offering which the king gives"), life, stability, protection, the names of the sea
TEXT = ['hotep', 'sedge', 'reed', 'bread', 'pot', 'ankh', 'djed', 'sa', 'nfr', 'sun', 'star', 'sky', 'water', 'nun', 'fish',
        'boat', 'heart', 'wedjat', 'ka', 'ba', 'house', 'night', 'road', 'shen', 'eye', 'pool', 'owl', 'vulture', 'cobra', 'scarab']
INK = [(52, 88, 140), (64, 112, 84), (150, 58, 38), (36, 32, 30), (52, 88, 140), (176, 128, 52)]
OUTLINE = (70, 34, 24)

def write_columns(im, blocks, rng):
    d = ImageDraw.Draw(im)
    for x0, y0, x1, y1, n in blocks:
        cw = (x1 - x0) / n
        for c in range(n):
            cx = x0 + cw * (c + 0.5); size = cw * 0.66; y = y0 + cw * 0.22; k = int(rng.integers(len(TEXT)))
            f = ER.font(size)
            while True:
                nm = TEXT[k % len(TEXT)]; k += int(rng.integers(1, 5)); ch = ER.HG.get(nm)
                if not ch: continue
                bb = d.textbbox((0, 0), ch, font=f); w, h = bb[2] - bb[0], bb[3] - bb[1]
                sc = min(1.0, (cw * 0.7) / max(1, w)); ff = f if sc > 0.97 else ER.font(size * sc)
                bb = d.textbbox((0, 0), ch, font=ff); w, h = bb[2] - bb[0], bb[3] - bb[1]
                if y + h > y1 - cw * 0.15: break
                d.text((cx - w / 2 - bb[0], y - bb[1]), ch, font=ff, fill=INK[int(rng.integers(len(INK)))], stroke_width=max(1, int(size * 0.035)), stroke_fill=OUTLINE)
                y += h + cw * 0.16

def age(name):
    rng = np.random.default_rng(abs(hash(name)) % (2 ** 31))
    im = Image.open(f'{SRC}/{name}.png').convert('RGB')
    blocks = json.load(open('tools/mural/columns.json')).get(name, [])
    write_columns(im, blocks, rng)
    a = np.asarray(im).astype(float); H, W, _ = a.shape; PPM = W / SIZE[name][0]
    lum = a.mean(2); sat = a.max(2) - a.min(2)
    # ChatGPT's mottled plaster, calmed: bare plaster pulled toward its own blur
    plain = ((lum > 180) & (sat < 70)).astype(float); plain = ndimage.gaussian_filter(plain, 2)
    blur = np.dstack([ndimage.gaussian_filter(a[..., i], 3) for i in range(3)])
    a = a * (1 - 0.6 * plain[..., None]) + blur * 0.6 * plain[..., None]
    # faded paint: a little less colour, lifted toward the plaster
    g = a.mean(2, keepdims=True); a = g + (a - g) * 0.82; a = a * 0.94 + np.array([214, 206, 188]) * 0.06
    yy, xx = np.mgrid[0:H, 0:W]; low = yy / H
    nz = lambda sc, sd, o=4: ER.noise((H, W), PPM, sc, sd, o)
    # mould spots: small dark brown dots in a few drifting patches
    patch = np.clip((nz(1.6, 3) - 0.58) * 5, 0, 1)
    patch = patch * np.clip((nz(2.5, 14, 2) - 0.5) * 4, 0, 1)   # (9.17.0) a few patches only
    dots = (rng.random((H, W)) < 0.004 * patch)
    dots = ndimage.binary_dilation(dots, iterations=max(1, int(PPM * 0.012)))
    spot = ndimage.gaussian_filter(dots.astype(float), 0.8) * (0.5 + 0.5 * nz(0.2, 4, 2))
    a = a * (1 - 0.55 * spot[..., None]) + np.array([70, 48, 32]) * 0.55 * spot[..., None]
    # damp: the foot of the wall darkened and stained upward unevenly
    damp = np.clip((low - 0.78 - 0.12 * (nz(1.2, 5, 3) - 0.5)) / 0.22, 0, 1)
    a = a * (1 - 0.28 * damp[..., None])
    # cracks: a few long fine lines from the top, wandering down
    cr = Image.new('L', (W, H), 0); dc = ImageDraw.Draw(cr)
    for _ in range(max(1, int(W / PPM / 4.5))):   # (9.17.0) plaster cracks: few, nearly straight runs broken at angles, now and then a short branch
        x = rng.uniform(0.1, 0.9) * W; y = 0.0; ang = math.pi / 2 + rng.normal(0, 0.25); pts = [(x, y)]; end = H * rng.uniform(0.35, 0.95)
        while y < end:
            seg = rng.uniform(0.15, 0.5) * PPM; ang += rng.normal(0, 0.45); ang = min(max(ang, math.pi * 0.3), math.pi * 0.7)
            x += math.cos(ang) * seg; y += math.sin(ang) * seg; pts.append((x, y))
            if rng.random() < 0.15: bx, by = x + rng.choice([-1, 1]) * rng.uniform(0.2, 0.5) * PPM, y + rng.uniform(0.2, 0.5) * PPM; dc.line([(x, y), (bx, by)], fill=160, width=1)
        dc.line(pts, fill=255, width=max(1, int(PPM * 0.007)))
    crack = ndimage.gaussian_filter(np.asarray(cr) / 255.0, 0.6)
    a = a * (1 - 0.32 * crack[..., None])   # fine, faint
    # (9.17.0, owner: drawn losses "doesn't look realistic enough", then "it looks pasted on top": flat filled holes with smooth
    # outlines read as shapes laid over the painting, layered or not) so the wall ages without holes: the paint faded unevenly
    # in broad soft areas (never shapes), rubbed thin where hands and silt touched it low down, dirt and damp darkening toward
    # the floor, the grime gathered in the cracks; the painting runs unbroken under all of it
    rub = np.clip((nz(0.8, 6, 4) - 0.45) * 2.2, 0, 1) * (0.35 + 0.65 * low ** 1.5)                 # the paint rubbed thin, more low down
    g2 = a.mean(2, keepdims=True); thin = g2 + (a - g2) * 0.55; thin = thin * 0.9 + np.array([214, 204, 184]) * 0.1
    a = a * (1 - 0.55 * rub[..., None]) + thin * 0.55 * rub[..., None]
    grime = np.clip(low - 0.55, 0, 1) / 0.45 * (0.7 + 0.6 * (nz(1.5, 9, 3) - 0.5))                    # dirt rising from the floor, unevenly
    a = a * (1 - 0.22 * grime[..., None]) + np.array([120, 100, 78]) * 0.22 * grime[..., None]
    a = a * (1 - 0.18 * np.clip(ndimage.gaussian_filter(crack, PPM * 0.02) * 6, 0, 1)[..., None])     # grime gathered along the cracks
    # (9.17.1, owner: "too geometric") the painted plaster does not end in a ruled line: at its sides and top it breaks off
    # raggedly into the rough rock it was laid on; the plaster stands proud of the rock, so a thin shadow falls on the rock
    # below and right of its broken edge, and the edge itself catches the light. Not a hole: the painting is whole inside.
    eL, eR, eT = xx / PPM, (W - 1 - xx) / PPM, yy / PPM
    band = 0.05 + 0.11 * nz(0.5, 15, 3) + 0.03 * (nz(0.05, 16, 2) - 0.5)
    rockm = (np.minimum(np.minimum(eL, eR), eT) < band).astype(float)
    rockm = ndimage.binary_opening(rockm > 0, iterations=1).astype(float)
    rk = np.array([104, 100, 94.0]) * (0.75 + 0.4 * nz(0.12, 17, 3))[..., None]
    rh = nz(0.08, 18, 3); gy_, gx_ = np.gradient(ndimage.gaussian_filter(rh, 1.0) * PPM * 0.6)
    rk = rk * (0.7 + 0.5 * np.clip(-0.5 * gx_ - 0.68 * gy_ + 0.5, 0, 1))[..., None]
    sh = np.clip(rockm - np.roll(np.roll(rockm, -max(2, int(PPM * 0.02)), 0), -max(2, int(PPM * 0.02)), 1), 0, 1)   # rock just below/right of the plaster's edge: in its shadow
    sh = np.clip(ndimage.binary_dilation(1 - rockm > 0, iterations=max(2, int(PPM * 0.02))).astype(float) - (1 - rockm), 0, 1)
    lipm = np.clip(ndimage.binary_dilation(rockm > 0, iterations=max(1, int(PPM * 0.008))).astype(float) - rockm, 0, 1)
    a = a * (1 - rockm[..., None]) + rk * rockm[..., None]
    a = a * (1 - 0.45 * ndimage.gaussian_filter(sh, 1.0)[..., None]) * (1 + 0.12 * lipm[..., None])
    a = ER.water(a, 0.12)
    out = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    wm, hm, ppm = SIZE[name]; out = out.resize((int(wm * ppm), int(hm * ppm)), Image.LANCZOS)
    os.makedirs(OUT, exist_ok=True); out.save(f'{OUT}/{name}.webp', quality=88, method=6)
    print(name, out.size, os.path.getsize(f'{OUT}/{name}.webp') // 1024, 'KB')

if __name__ == '__main__':
    for n in (sys.argv[1:] or SIZE): age(n)
