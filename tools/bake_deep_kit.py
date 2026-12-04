# (9.2.0, owner: "pass over the olive steel to... the dark blue, the text box... change the game from one design to the
# other; we don't move the things around") The panel kit in the talk plate's design, in assets/ui/deep with the olive
# kit's own file names and sizes, so every panel keeps its place and only its look changes:
#  - panel.png: the owner's painted plate (tools/ui_src/talk_parts.webp) laid out as a square nine-slice: the worn
#    warm-grey frame with its kelp-root corners (the corners fit the old 60 px slice), a deep blue-black board;
#  - tile.png: the board's own paint, from the owner's plate's slate board, seamless, in blue-black;
#  - well.png: a sunken socket, from the owner's pressed reply plate;
#  - btn-olive(-down).png: a plain button, the owner's reply plate (normal, pressed); btn-cream(-down).png: the one
#    "press me" button, the same plate with a bone-grey board;
#  - pegboard.png, instrument.png, locker-door(-m).jpg: the olive ones mapped into the same palette.
# Usage: python3 tools/bake_deep_kit.py
import numpy as np
from PIL import Image, ImageFilter
SRC, OLD, OUT = 'tools/ui_src/talk_parts.webp', 'assets/ui/olive/', 'assets/ui/deep/'
sheet = np.asarray(Image.open(SRC).convert('RGBA')).copy()
def crop(x0, y0, x1, y1): return sheet[y0:y1, x0:x1].copy()
box = crop(32, 176, 1505, 532); src = box[0:40, 1070:1300].copy(); x = 417
while x < 1059: w = min(230, 1059 - x); box[0:40, x:x + w] = src[:, :w]; x += w
BTN, BTN_DOWN = crop(33, 721, 506, 894), crop(1030, 721, 1502, 894)
DARK, LIGHT = np.array([9, 13, 19.0]), np.array([30, 38, 47.0])      # the board: deep blue-black, its lights a cold slate (kept close: the olive tile's mottle read as camouflage when stretched)

def ramp(img, dark=DARK, light=LIGHT, lo=None, hi=None):
    """the picture's light mapped into the board's palette, its brushwork kept"""
    a = np.asarray(img.convert('RGBA')).astype(float); L = a[..., :3].mean(axis=2)
    lo = np.percentile(L, 2) if lo is None else lo; hi = np.percentile(L, 98) if hi is None else hi
    t = np.clip((L - lo) / max(1, hi - lo), 0, 1)[..., None]
    rgb = dark * (1 - t) + light * t
    return Image.fromarray(np.dstack([rgb, a[..., 3:]]).astype(np.uint8), 'RGBA')

def metal(arr):
    """the owner's frame toned as on the talk plate: glints brought down, colour taken half out (warm grey)"""
    f = arr.astype(float) / 255; rgb = f[..., :3]; L = rgb.mean(axis=2, keepdims=True)
    rgb = rgb - (rgb - L) * 0.25; rgb = np.where(L > 0.42, 0.42 + (rgb - 0.42) * 0.55, rgb)
    return np.dstack([np.clip(rgb, 0, 1) * 255, f[..., 3:] * 255]).astype(np.uint8)

def nine(arr, sl, size, dst):
    """a nine-slice of arr (slices t, r, b, l in its pixels) drawn to size (w, h) with borders dst (t, r, b, l)"""
    im = Image.fromarray(arr, 'RGBA'); W0, H0 = im.size; W, H = size; t, r, b, l = sl; T, R, B, Lf = dst
    out = Image.new('RGBA', (W, H)); xs = [(0, l, 0, Lf), (l, W0 - r, Lf, W - R), (W0 - r, W0, W - R, W)]; ys = [(0, t, 0, T), (t, H0 - b, T, H - B), (H0 - b, H0, H - B, H)]
    for sx0, sx1, dx0, dx1 in xs:
        for sy0, sy1, dy0, dy1 in ys:
            if dx1 > dx0 and dy1 > dy0: out.alpha_composite(im.crop((sx0, sy0, sx1, sy1)).resize((dx1 - dx0, dy1 - dy0), Image.LANCZOS), (dx0, dy0))
    return out

def board_under(frame, board, inner_alpha=1.0):
    """the frame laid over a board that fills its inside (the frame's own see-through middle replaced)"""
    fr = np.asarray(frame).astype(float) / 255; bd = np.asarray(board.convert('RGBA').resize(frame.size)).astype(float) / 255
    a = fr[..., 3:4]; inside = np.asarray(Image.fromarray((np.ones(frame.size[::-1]) * 255).astype(np.uint8)))
    rgb = fr[..., :3] * a + bd[..., :3] * (1 - a); al = np.maximum(a[..., 0], inner_alpha)
    return Image.fromarray((np.dstack([rgb, al]) * 255).astype(np.uint8), 'RGBA')

def hollow(arr, inner):
    """the plate's board taken out, so a board of our own goes under its frame (inner: the frame's width in its pixels)"""
    from scipy import ndimage
    a = arr.copy(); d = ndimage.distance_transform_edt(a[..., 3] > 128); k = np.clip((d - inner) / (inner * 0.35), 0, 1)
    a[..., 3] = (a[..., 3] * (1 - k)).astype(np.uint8); return a

def board_tile(n=1024):
    """the board's paint taken from the owner's own plate (its slate board, cracks and all), laid in feathered strips and
    made seamless (blended with itself shifted half a tile), then mapped into the deep blue-black"""
    rng = np.random.default_rng(7); raw = box[70:300, 220:1250, :3].astype(float); h0, w0 = raw.shape[:2]
    acc = np.zeros((n + 200, n, 3)); wt = np.zeros((n + 200, n, 1)); y = 0
    while y < n + 60:
        ox = int(rng.integers(0, max(1, w0 - n))) if w0 > n else 0; strip = raw[:, ox:ox + n] if w0 >= n else np.tile(raw, (1, n // w0 + 1, 1))[:, :n]
        hh = min(h0, n + 200 - y); w = np.ones((hh, 1, 1)); f = 40
        w[:f, 0, 0] = np.linspace(0, 1, f); w[-f:, 0, 0] = np.linspace(1, 0, f)
        acc[y:y + hh] += strip[:hh] * w; wt[y:y + hh] += w; y += h0 - f
    t = (acc / np.maximum(wt, 1e-6))[:n]
    yy, xx = np.mgrid[0:n, 0:n] / n; m = (np.minimum(np.minimum(xx, 1 - xx), np.minimum(yy, 1 - yy)) * 2)[..., None]
    t = t * m + np.roll(np.roll(t, n // 2, 0), n // 2, 1) * (1 - m)
    return ramp(Image.fromarray(np.clip(t, 0, 255).astype(np.uint8)).convert('RGBA'))
tile = board_tile(); tile.convert('RGB').save(OUT + 'tile.png', optimize=True)
# panel: 720 square, the frame's corners scaled so the ornament sits inside the 60 px slice
fr = nine(metal(hollow(box, 40)), (68, 146, 86, 146), (720, 720), (28, 60, 35, 60))
board_under(fr, tile.crop((150, 150, 870, 870))).convert('RGB').save(OUT + 'panel.png', optimize=True)
# well: 192 square, slice 30, a sunken socket: the pressed plate's frame round a darker board
wb = ramp(tile.crop((0, 0, 192, 192)), DARK * 0.6, LIGHT * 0.55)
board_under(nine(metal(hollow(BTN_DOWN, 22)), (36, 104, 36, 104), (192, 192), (11, 30, 11, 30)), wb).save(OUT + 'well.png', optimize=True)
# buttons: 240 x 96, slice 28
calm = lambda im: im.filter(ImageFilter.GaussianBlur(2.2))
bb = calm(ramp(tile.crop((0, 0, 240, 96)), DARK * 1.9, LIGHT * 1.15))
bd = calm(ramp(tile.crop((0, 0, 240, 96)), DARK * 1.2, LIGHT * 0.8))
bc = calm(ramp(tile.crop((0, 0, 240, 96)), np.array([150, 145, 133.0]), np.array([184, 178, 163.0])))
bcd = calm(ramp(tile.crop((0, 0, 240, 96)), np.array([120, 116, 106.0]), np.array([150, 145, 133.0])))
for name, plate, board in [('btn-olive', BTN, bb), ('btn-olive-down', BTN_DOWN, bd), ('btn-cream', BTN, bc), ('btn-cream-down', BTN_DOWN, bcd)]:
    board_under(nine(metal(hollow(plate, 22)), (36, 104, 36, 104), (240, 96), (10, 28, 10, 28)), board).save(OUT + name + '.png', optimize=True)
ramp(Image.open(OLD + 'pegboard.png'), DARK * 0.4, LIGHT * 0.8).convert('RGB').save(OUT + 'pegboard.png', optimize=True)
ramp(Image.open(OLD + 'instrument.png')).save(OUT + 'instrument.png', optimize=True)
for n in ['locker-door.jpg', 'locker-door-m.jpg']: ramp(Image.open(OLD + n), DARK * 0.8, LIGHT * 1.35).convert('RGB').save(OUT + n, quality=88)
print('deep kit written')
