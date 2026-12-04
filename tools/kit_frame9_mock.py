# (9.7.0) the owner's generated frame (owner_984_frame) cut into a nine-slice: four corners, plain edge lengths, one rope band
from PIL import Image
import numpy as np, random
D = '/tmp/claude-0/-home-user-earldiver/b41c1f7e-0b97-5070-b71a-d1c24bdba339/scratchpad/up/'
im = Image.open('/home/user/earldiver/docs/v9_record/owner_984_frame.webp').convert('RGB'); a = np.asarray(im).astype(float)
H, W = a.shape[:2]
al = np.clip((a.max(axis=2) - 12) / 16, 0, 1)
X0, X1, Y0, Y1 = 54, 1482, 46, 967           # the frame's outer edges
BI = 40                                       # bar thickness
CB = 200                                      # the corner box, from the outer edge
def rgba(region_a, region_al): return Image.fromarray(np.dstack([region_a, region_al * 255]).astype(np.uint8), 'RGBA')
def corner(x, y, fx, fy, keep_coral):
    """the corner box with its outer corner at (x, y), in its own orientation; coral cleared from inside the frame"""
    xs = slice(x, x + CB) if not fx else slice(x - CB, x)
    ys = slice(y, y + CB) if not fy else slice(y - CB, y)
    c = a[ys, xs].copy(); m = al[ys, xs].copy()
    if not keep_coral:
        yy, xx = np.mgrid[0:CB, 0:CB]
        ix = (xx > BI + 10) if not fx else (xx < CB - BI - 10)
        iy = (yy > BI + 10) if not fy else (yy < CB - BI - 10)
        m[ix & iy] = 0
    return rgba(c, m)
corners = [corner(X0, Y0, False, False, False), corner(X1, Y0, True, False, False), corner(X0, Y1, False, True, False), corner(X1, Y1, True, True, False)]
leg = corner(X0, Y0, False, False, True)
top = rgba(a[Y0:Y0 + BI + 4, X0 + CB:X0 + CB + 520], al[Y0:Y0 + BI + 4, X0 + CB:X0 + CB + 520])
side = rgba(a[Y0 + CB:Y0 + CB + 230, X0:X0 + BI + 4], al[Y0 + CB:Y0 + CB + 230, X0:X0 + BI + 4])
rope = rgba(a[470:530, X0 - 12:X0 + BI + 14], al[470:530, X0 - 12:X0 + BI + 14])

def panel(w, h, k, legendary=False, seed=2, board=(12, 16, 24, 255)):
    random.seed(seed); bg = Image.new('RGBA', (w, h), board or (0, 0, 0, 0))
    sc = lambda img: img.resize((max(1, int(img.width * k)), max(1, int(img.height * k))), Image.LANCZOS)
    cs = int(CB * k); m = 6
    T, Sd = sc(top), sc(side)
    x = m + cs - 2
    while x < w - m - cs + 2:
        p = T.crop((0, 0, min(T.width, w - m - cs + 2 - x), T.height)); bg.alpha_composite(p, (x, m)); bg.alpha_composite(p.transpose(Image.FLIP_TOP_BOTTOM), (x, h - m - T.height)); x += p.width
    y = m + cs - 2
    while y < h - m - cs + 2:
        p = Sd.crop((0, 0, Sd.width, min(Sd.height, h - m - cs + 2 - y))); bg.alpha_composite(p, (m, y)); bg.alpha_composite(p.transpose(Image.FLIP_LEFT_RIGHT), (w - m - Sd.width, y)); y += p.height
    R = sc(rope)
    for side_x in (m - int(12 * k), w - m - R.width + int(12 * k)):
        yy = random.randint(m + cs + 20, h - m - cs - 20 - R.height) if h - 2 * cs > 80 else None
        if yy: bg.alpha_composite(R if side_x < w / 2 else R.transpose(Image.FLIP_LEFT_RIGHT), (side_x, yy))
    C = [sc(c) for c in corners]
    if legendary: C[0] = sc(leg)
    bg.alpha_composite(C[0], (m, m)); bg.alpha_composite(C[1], (w - m - C[1].width, m))
    bg.alpha_composite(C[2], (m, h - m - C[2].height)); bg.alpha_composite(C[3], (w - m - C[3].width, h - m - C[3].height))
    return bg

if __name__ == '__main__':
    out = Image.new('RGBA', (1700, 760), (7, 9, 13, 255))
    out.alpha_composite(panel(560, 700, 0.42), (20, 30)); out.alpha_composite(panel(1060, 420, 0.42, legendary=True), (610, 30))
    out.alpha_composite(panel(300, 300, 0.42), (610, 440)); out.alpha_composite(panel(160, 160, 0.42), (940, 440))
    out.save(D + 'frame9.png'); out.crop((610, 30, 1010, 330)).resize((800, 600), Image.LANCZOS).save(D + 'frame9_zoom.png'); print('ok')
