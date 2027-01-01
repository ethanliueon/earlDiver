# (10.8.0) Compares two folders of pictures from tools/tests/shots.cjs, scene by scene.
#   python3 tools/tests/shotcmp.py <dirA> <dirB> [sheet.png]
# Prints, for each scene, how many pixels differ by more than 2 levels and the largest difference; writes a sheet of
# the scenes that differ (A, B, and the difference made ten times stronger).
import sys, os
import numpy as np
from PIL import Image
A, B = sys.argv[1], sys.argv[2]; out = sys.argv[3] if len(sys.argv) > 3 else None
bad = []; same = 0; near = 0
for f in sorted(os.listdir(A)):
    if not f.endswith('.png') or not os.path.exists(os.path.join(B, f)): continue
    a = np.asarray(Image.open(os.path.join(A, f)).convert('RGB')).astype(int); b = np.asarray(Image.open(os.path.join(B, f)).convert('RGB')).astype(int)
    if a.shape != b.shape: bad.append((f, -1, -1, a, b)); print(f'{f:24s} SIZE DIFFERS'); continue
    d = np.abs(a - b).max(axis=2); n = int((d > 2).sum()); mx = int(d.max())
    if n == 0: same += 1
    elif n < d.size * 0.006 and mx < 14: near += 1; print(f'{f:24s} near: {n} px, largest {mx} (a fire or a spark: these differ between two runs of one build)')
    else: bad.append((f, n, mx, a, b)); print(f'{f:24s} {n:7d} px differ ({100 * n / d.size:.2f} %), largest {mx}')
print(f'same: {same}, near: {near}, differ: {len(bad)}')
if out and bad:
    rows = []
    for f, n, mx, a, b in bad[:12]:
        if n < 0: continue
        d = np.clip(np.abs(a - b) * 10, 0, 255)
        rows.append(np.concatenate([a, b, d], axis=1))
    if rows: Image.fromarray(np.concatenate(rows, axis=0).astype('uint8')).save(out); print('sheet:', out)
