#!/usr/bin/env python3
# (8.3.1, owner: "for some the lighting or the colours are too flattering... colour grading or small edits, your call")
# The repainted cast (assets/people/raw2, cut by tools/cut_people2.py) finished for the game -> assets/people/<name>.png.
# What was still flattering, and what is done about each:
#  - a studio sheen on foreheads, noses and cheeks: the top of the tonal range is pressed down (nobody is lit for a portrait)
#  - rosy, healthy, orange skin: warm tones lose a fifth of their colour and lean sallow; lips and noses stop glowing
#  - warm shadows: the darks take a little of the sea's blue-green, so a face belongs to the water it is shown over
#  - three people in one black vest: Margaret's hood goes navy (her old jacket), Finn's olive (his), Kade keeps the black
#  - Ossie's oilskin was a clean yellow (the palette has none): it is ochre gone brown
#  - the cut edge: wisps of hair carried the sheet's grey; near the edge, grey like the ground is let go
# Run: python3 tools/cut_people2.py && python3 tools/finish_people.py
import os, numpy as np
from PIL import Image, ImageFilter
D = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(D, '..', 'assets', 'people', 'raw2'); OUT = os.path.join(D, '..', 'assets', 'people')
GROUND = np.array([62, 62, 62]) / 255
TINT = {}   # (8.3.3) Margaret and Finn came back in their own colours on the third pass
NEW3 = {'kade', 'tomas', 'margaret', 'kade_b', 'tomas_b', 'margaret_b'}   # cut clean by tools/cut_people3.py: no edge or hole work (grey hair is near the ground's grey), brought to the others' size       # the hood and sleeves, never the vest's webbing highlights
def hsv_sat(rgb): mx = rgb.max(-1); mn = rgb.min(-1); return np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-5), 0)
for fn in sorted(os.listdir(SRC)):
    name = fn[:-4]; a = np.asarray(Image.open(os.path.join(SRC, fn)).convert('RGBA')).astype(np.float32) / 255; rgb, al = a[..., :3].copy(), a[..., 3].copy(); h, w = al.shape
    # the edge: within 7 px of outside, grey like the ground goes
    if name not in NEW3:
        inner = np.asarray(Image.fromarray((al * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(15))).astype(np.float32) / 255
        band = (inner < 0.5); dist = np.abs(rgb - GROUND).sum(-1); al = np.where(band, al * np.clip((dist - 0.035) / 0.09, 0, 1), al)
        hole = Image.fromarray(((dist < 0.024) * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(5)); al = al * (1 - np.asarray(hole).astype(np.float32) / 255 * (np.linspace(0, 1, h)[:, None] < 0.5))   # the ground seen through hair: the sheet's grey is perfectly flat, so in the upper half (hair) a patch of exactly that grey is ground; lower down grey cloth is left alone
        al = np.asarray(Image.fromarray((al * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6))).astype(np.float32) / 255
    lum = (rgb * [0.3, 0.59, 0.11]).sum(-1, keepdims=True); sat = hsv_sat(rgb)[..., None]
    warm = ((rgb[..., 0:1] > rgb[..., 1:2] * 1.06) & (rgb[..., 1:2] > rgb[..., 2:3] * 0.98)).astype(np.float32) * np.clip((lum - 0.16) / 0.12, 0, 1)   # skin and other warm things, not the dark clothes
    if name != 'crab':
        k = np.clip((lum - 0.5) / 0.3, 0, 1); rgb = rgb * (1 - 0.2 * k * warm)                    # the sheen pressed down
        lum = (rgb * [0.3, 0.59, 0.11]).sum(-1, keepdims=True)
        rgb = lum + (rgb - lum) * (1 - (0.34 if name.startswith('tomas') else 0.2) * warm)                                               # less rosy
        rgb = rgb * (1 + warm * (np.array([-0.035, 0.012, 0.0])))                                # toward sallow
        red = np.clip((rgb[..., 0:1] - rgb[..., 1:2] * 1.42) / 0.08, 0, 1) * warm                # noses, lips, ears that glow
        lum = (rgb * [0.3, 0.59, 0.11]).sum(-1, keepdims=True); rgb = lum + (rgb - lum) * (1 - 0.3 * red)
    else:
        lum = (rgb * [0.3, 0.59, 0.11]).sum(-1, keepdims=True); rgb = lum + (rgb - lum) * 0.86   # the claw a little less orange
    if name in TINT:   # dark, colourless cloth in the lower two thirds
        yy = np.linspace(0, 1, h)[:, None, None]; cloth = (np.clip((0.3 - lum) / 0.1, 0, 1) * np.clip((0.2 - sat) / 0.1, 0, 1) * np.clip((yy - 0.42) / 0.08, 0, 1))
        rgb = rgb * (1 + cloth * (np.array(TINT[name]) - 1)) + cloth * (np.array(TINT[name]) - 0.9) * 0.02
    if name == 'ossie':  # yellow cloth -> worn ochre-brown
        yel = np.clip((rgb[..., 0:1] - rgb[..., 2:3] * 1.9) / 0.12, 0, 1) * np.clip((rgb[..., 1:2] - rgb[..., 2:3] * 1.45) / 0.1, 0, 1)
        lum = (rgb * [0.3, 0.59, 0.11]).sum(-1, keepdims=True); rgb = rgb * (1 - yel) + yel * ((lum + (rgb - lum) * 0.55) * np.array([0.9, 0.84, 0.8]))
    lum = (rgb * [0.3, 0.59, 0.11]).sum(-1, keepdims=True); dark = np.clip(1 - lum / 0.32, 0, 1)
    rgb = rgb + dark * np.array([-0.006, 0.008, 0.016])                                           # the sea in the shadows
    rgb = np.clip(rgb * 0.95, 0, 1)
    al = al * ((al > 0.5).sum(0) >= 40)[None, :]                                                  # a stray sliver of a neighbour at the crop's side goes
    out = np.dstack([rgb, al]); im = Image.fromarray((out * 255).round().astype(np.uint8), 'RGBA')
    if name in NEW3: im = im.resize((round(im.width * 440 / im.height), 440), Image.LANCZOS)
    if name == 'crab': im = im.resize((round(im.width * 400 / im.height), 400), Image.LANCZOS)
    im.save(os.path.join(OUT, name + '.png'), optimize=True); print('finished', name, im.size)
