# (7.38.0, owner) The story's portraits are cut from the owner's painted cast sheet (tools/people_src/cast_sheet.webp):
# each figure cropped, its flat slate background flood-filled away from the crop's edges (so nothing inside the figure
# that happens to be slate is lost), only the figure itself kept (a neighbour's shoulder at the edge goes), the edge
# feathered by a pixel. Run: python3 tools/cut_people.py  ->  assets/people/<name>.png
from PIL import Image, ImageFilter
from collections import deque
SRC = 'tools/people_src/cast_sheet.webp'
CUTS = {  # name: crop box (the right-facing view of each)
    'keeper': (150, 36, 492, 426), 'kade': (560, 36, 897, 426), 'margaret': (988, 56, 1300, 426),
    'ellis': (10, 492, 350, 882), 'june': (503, 492, 782, 882), 'tomas': (778, 492, 1092, 882), 'pryce': (1210, 492, 1450, 882),
}
BG = (80, 80, 96)
FADE = {}
# (8.2.1) Ellis and Finn are cut from their fuller view, which stands in front on the sheet with both shoulders; the
# second view behind it is cut away along the shoulder (sheet coordinates)
ERASE = {'ellis': [(299, 660), (299, 741), (320, 766), (334, 800), (342, 840), (344, 882), (360, 882), (360, 660)],
         'tomas': [(1018, 670), (1018, 704), (1030, 726), (1034, 760), (1035, 882), (1100, 882), (1100, 670)]}
TOL = {'margaret': 13, 'ellis': 15, 'tomas': 15}  # a navy jacket close to the slate: a tighter match  # (from, to, below) as shares of width and height
im = Image.open(SRC).convert('RGB')
for name, box in CUTS.items():
    c = im.crop(box); W, H = c.size
    if name in ERASE:
        from PIL import ImageDraw
        ImageDraw.Draw(c).polygon([(x - box[0], y - box[1]) for x, y in ERASE[name]], fill=BG)
    px = c.load()
    near = lambda p: sum((p[i] - BG[i]) ** 2 for i in range(3)) ** 0.5 < TOL.get(name, 24)
    bg = [[False] * W for _ in range(H)]; q = deque()
    if name in ERASE:  # these two touch the crop's foot and side: the background is found from the top and from the cut-away part only
        for x in range(W): q.append((x, 0))
        ex, ey = ERASE[name][-1]; q.append((min(W - 1, ex - box[0] - 3), ey - box[1] + 30))
    else:
        for x in range(W):
            for y in (0, H - 1): q.append((x, y))
        for y in range(H):
            for x in (0, W - 1): q.append((x, y))
    while q:
        x, y = q.popleft()
        if x < 0 or y < 0 or x >= W or y >= H or bg[y][x] or not near(px[x, y]): continue
        bg[y][x] = True; q.extend(((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)))
    # keep the largest piece of figure only (a neighbour's shoulder at the edge goes)
    seen = [[False] * W for _ in range(H)]; best = None
    for sy in range(H):
        for sx in range(W):
            if bg[sy][sx] or seen[sy][sx]: continue
            comp = []; dq = deque([(sx, sy)]); seen[sy][sx] = True
            while dq:
                x, y = dq.popleft(); comp.append((x, y))
                for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                    if 0 <= nx < W and 0 <= ny < H and not bg[ny][nx] and not seen[ny][nx]: seen[ny][nx] = True; dq.append((nx, ny))
            if not best or len(comp) > len(best): best = comp
    m = Image.new('L', (W, H), 0); mp = m.load()
    for x, y in best: mp[x, y] = 255
    m = m.filter(ImageFilter.GaussianBlur(0.8))
    out = c.convert('RGBA'); out.putalpha(m)
    if name in FADE:  # the paired views: the far shoulder, where the sheet's other view overlapped it, fades into the dark
        a = out.getchannel('A'); ap = a.load(); f0, f1, ny = FADE[name]
        for y in range(int(H * ny), H):
            k = min(1, (y - H * ny) / (H * 0.08))
            for x in range(W):
                t = min(1, max(0, (x / W - f0) / (f1 - f0))); ap[x, y] = int(ap[x, y] * (1 - k + k * t * t * (3 - 2 * t)))
        out.putalpha(a)
    out = out.crop(out.getbbox())
    out.save(f'assets/people/{name}.png'); print(name, out.size)
