# (10.21.0) Bakes the kelp forest's fronds with the coral builder (tools/coral/kinds.py kelp): five heights, three of
# each, at 40 px a metre, into assets/kelp/k<metres>_<n>.webp. js/render_life.js drawKelp stands one at every stalk of
# the world, taken by the stalk's height, and bends it with the swell.   Usage: python3 tools/bake_kelp.py
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'coral'))
import kinds as K
OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'kelp'); os.makedirs(OUT, exist_ok=True)
for hm in (4, 8, 14, 22, 32):
    for v in range(3):
        im = K.kelp(100 + hm * 7 + v * 31 + (v * 2 + hm) % 6, hm, cur=1); im.save(os.path.join(OUT, f'k{hm}_{v}.webp'), quality=90, method=6); print(hm, v, im.size)
