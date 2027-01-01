# (10.9.0) Lays two folders of screenshots side by side, one sheet a screen: before on the left, after on the right.
#   python3 tools/tests/sidebyside.py <before dir> <after dir> <out dir> [name ...]
import sys, os
from PIL import Image
A, B, O = sys.argv[1:4]; only = sys.argv[4:]; os.makedirs(O, exist_ok=True)
for f in sorted(os.listdir(A)):
    if not f.endswith('.png') or not os.path.exists(os.path.join(B, f)) or (only and f[:-4] not in only): continue
    a = Image.open(os.path.join(A, f)).convert('RGB'); b = Image.open(os.path.join(B, f)).convert('RGB')
    o = Image.new('RGB', (a.width + b.width + 16, max(a.height, b.height)), (8, 10, 14)); o.paste(a, (0, 0)); o.paste(b, (a.width + 16, 0))
    if o.width > 2400: o = o.resize((2400, round(o.height * 2400 / o.width)), Image.LANCZOS)
    o.save(os.path.join(O, f[:-4] + '.jpg'), quality=86)
