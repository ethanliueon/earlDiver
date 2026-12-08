# (9.17.0) Finds the empty ruled text columns ChatGPT left in each painted wall (docs/v9_record/mural_back), so the game's
# own hieroglyphs can be written into them: the thin dark red-brown vertical rules are found as long runs of rule-coloured
# pixels, rules of about the same span and even spacing are grouped into a block, and a block is kept only if the
# columns between its rules are plain plaster. Writes tools/mural/columns.json (per wall: blocks of [x0, y0, x1, y1, n]),
# which the ageing pass reads; a per-wall override in FIX replaces a block the detector gets wrong.
# Usage: python3 tools/mural/columns.py [--show]
import json, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

SRC = 'docs/v9_record/mural_back'
WALLS = ['01_corridor_procession', '02_corridor_sunboat', '03_corridor_fields', '04_chamber_gods', '05_hall_judgement',
         '06_hall_winged', '07_facade_god', '08_facade_king', '09_extra_squid', '10_extra_deepfish']
# (rules alone missed blocks and split others) each block's rough box, read off the pictures by eye; refine() finds the exact
# rules and edges inside it. 'slot' is an unruled pale panel (the baboons' compartments): one column, its own edges.
ROUGH = {
 '01_corridor_procession': [(40, 100, 240, 500), (1305, 100, 1500, 500), (695, 510, 855, 930)],
 '02_corridor_sunboat': [(50, 120, 270, 600), (1270, 120, 1490, 600)] + [('slot', 195 + 250 * k, 620, 255 + 250 * k, 895) for k in range(6)],
 '03_corridor_fields': [(1130, 100, 1400, 460)],
 '04_chamber_gods': [(40, 100, 1500, 280)],
 '05_hall_judgement': [(1165, 425, 1500, 890)],
 '06_hall_winged': [(915, 100, 1500, 360)],
 '07_facade_god': [(50, 100, 975, 350)],
 '08_facade_king': [(50, 100, 975, 350)],
 '09_extra_squid': [],
 '10_extra_deepfish': [(120, 200, 215, 440), (620, 200, 850, 390), (1280, 200, 1390, 435), (355, 710, 490, 885), (830, 810, 1115, 885)],
}
def refine(name):
    a = np.asarray(Image.open(f'{SRC}/{name}.png').convert('RGB')).astype(float)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; lum = (r + g + b) / 3
    rule = (r - b > 20) & (lum < 185); plain = (lum > 185) & (np.abs(r - g) < 45)
    out = []
    for box in ROUGH[name]:
        if box[0] == 'slot':   # a pale panel: its bright interior's extent
            _, x0, y0, x1, y1 = box; m = plain[y0:y1, x0:x1]
            cols = np.nonzero(m.mean(0) > 0.75)[0]; rows = np.nonzero(m.mean(1) > 0.6)[0]
            if len(cols) > 8 and len(rows) > 40: out.append([int(x0 + cols[0]), int(y0 + rows[0]), int(x0 + cols[-1]), int(y0 + rows[-1]), 1])
            continue
        x0, y0, x1, y1 = box; m = rule[y0:y1, x0:x1]
        prof = m.mean(0); xs = np.nonzero(prof > 0.45)[0]
        peaks = []
        for x in xs:
            if peaks and x - peaks[-1][-1] <= 3: peaks[-1].append(x)
            else: peaks.append([x])
        px = [x0 + int(np.mean(p)) for p in peaks]
        if len(px) < 2: continue
        sub = rule[y0:y1, px[0]:px[-1] + 1]; rows = np.nonzero(sub.mean(1) > 0.6)[0]          # a horizontal rule across the block
        ytop = y0 + (int(rows[0]) if len(rows) and rows[0] < (y1 - y0) * 0.3 else 0)
        vcol = rule[y0:y1, px[len(px) // 2]]; vy = np.nonzero(vcol)[0]                      # the rules' foot
        ybot = y0 + int(vy[-1]) if len(vy) else y1
        out.append([px[0], ytop, px[-1], ybot, len(px) - 1])
    return out
if __name__ == '__main__':
    out = {n: refine(n) for n in WALLS}
    json.dump(out, open('tools/mural/columns.json', 'w'), indent=1)
    for n, bl in out.items(): print(n, bl)
    if '--show' in sys.argv:
        ims = []
        for n in WALLS:
            im = Image.open(f'{SRC}/{n}.png').convert('RGB'); d = ImageDraw.Draw(im)
            for x0, y0, x1, y1, k in out[n]: d.rectangle([x0, y0, x1, y1], outline=(0, 200, 0), width=6)
            im.thumbnail((512, 512)); ims.append(im)
        sheet = Image.new('RGB', (5 * 520, 2 * 520), (30, 30, 30))
        for i, im in enumerate(ims): sheet.paste(im, ((i % 5) * 520, (i // 5) * 520))
        sheet.save(sys.argv[-1] if sys.argv[-1].endswith('.png') else 'cols.png')
