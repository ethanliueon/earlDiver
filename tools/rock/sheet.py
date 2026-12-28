# (10.0.0) The rock builder's test sheet: every piece on the game's own dark ground (the tunnel's fill, rgb 9 11 14).
# Usage: python3 tools/rock/sheet.py [out.png]
import sys, os
sys.path.insert(0, 'tools')
import numpy as np
from PIL import Image
import rock

GROUND = (9, 11, 14)
def tile(arr, label=None):
    im = Image.fromarray(arr, 'RGBA'); bg = Image.new('RGBA', im.size, GROUND + (255,)); bg.alpha_composite(im); return bg.convert('RGB')
def main(out='docs/v9_record/v10/rock_builder_tests.png', only=None):
    P = [
        ('talus_basalt', lambda: rock.talus(w=6, h=2.4, kind='basalt', seed=3, ppm=64)),
        ('talus_fallen_masonry', lambda: rock.talus(w=5, h=2.0, kind='masonry', seed=8, ppm=64, n=70, squared=0.8, size=(0.12, 0.8))),
        ('boulder_limestone', lambda: rock.boulder(1.6, 'limestone', 2, ppm=96)),
        ('boulder_basalt', lambda: rock.boulder(1.3, 'basalt', 6, ppm=96)),
        ('wall_limestone', lambda: rock.broken_wall(7, 5, 'limestone', 4, ppm=48)),
        ('wall_masonry', lambda: rock.broken_wall(7, 5, 'masonry', 5, ppm=48, rake=0.5, jag=0.5)),
        ('wall_columns', lambda: rock.broken_wall(7, 5, 'basalt', 9, ppm=48, columns=True)),
        ('niche_limestone', lambda: rock.niche(4.2, 3.6, 1.5, 1.9, 'limestone', 1, ppm=64)),
        ('niche_basalt', lambda: rock.niche(4.2, 3.6, 1.7, 1.6, 'basalt', 7, ppm=64, arch=0.9)),
    ]
    ims = []
    for name, fn in P:
        if only and name not in only: continue
        im = tile(fn()); ims.append((name, im)); print(name, im.size, flush=True)
    W = 1900; x = y = 10; rowh = 0; places = []
    for name, im in ims:
        if x + im.width + 10 > W: x = 10; y += rowh + 10; rowh = 0
        places.append((im, x, y)); x += im.width + 10; rowh = max(rowh, im.height)
    sheet = Image.new('RGB', (W, y + rowh + 10), GROUND)
    for im, px, py in places: sheet.paste(im, (px, py))
    os.makedirs(os.path.dirname(out), exist_ok=True); sheet.save(out); print('sheet', sheet.size, out)
if __name__ == '__main__':
    main(*(sys.argv[1:2] or ['docs/v9_record/v10/rock_builder_tests.png']), only=sys.argv[2:] or None)
