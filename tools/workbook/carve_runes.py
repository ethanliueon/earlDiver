# Carves each script's signs into a plate of worn warm-grey steel, as the plan describes runes: a groove with a dark
# inner wall and one lit edge, worn, partly filled with grime; a second row lit from inside the groove (sky blue).
import numpy as np, glob, sys
from PIL import Image, ImageFilter
rng = np.random.default_rng(7)
def blur(a, r): return np.asarray(Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), dtype=np.float32)/255
def noise(h, w, scales):
    out = np.zeros((h, w), np.float32)
    for s, k in scales:
        n = rng.random((max(2,h//s), max(2,w//s))).astype(np.float32)
        out += k * np.asarray(Image.fromarray((n*255).astype(np.uint8)).resize((w, h), Image.BICUBIC), np.float32)/255
    return out / sum(k for _, k in scales)
def shift(a, dx, dy):
    b = np.zeros_like(a); h, w = a.shape
    b[max(0,dy):h+min(0,dy), max(0,dx):w+min(0,dx)] = a[max(0,-dy):h+min(0,-dy), max(0,-dx):w+min(0,-dx)]; return b
def plate(masks, cols, cell=130, lit=False):
    rows = (len(masks)+cols-1)//cols; W, H = cols*cell+60, rows*cell+60
    base = np.array([0.30, 0.29, 0.27], np.float32)  # warm grey steel
    n = noise(H, W, [(64, 0.5), (16, 0.3), (4, 0.2)])
    img = base[None,None,:] * (0.86 + 0.26*n[...,None])
    # scratches: thin straight-ish lines, faint
    sc = Image.new('L', (W, H), 0); from PIL import ImageDraw; d = ImageDraw.Draw(sc)
    for _ in range(int(W*H/2500)):
        x, y = rng.random()*W, rng.random()*H; a = rng.normal(0.3, 0.5); L = rng.random()*60+10
        d.line([x, y, x+np.cos(a)*L, y+np.sin(a)*L], fill=int(rng.random()*90+30), width=1)
    s = np.asarray(sc, np.float32)/255; img += 0.10*s[...,None]
    pits = (rng.random((H, W)) > 0.9992).astype(np.float32) * (noise(H, W, [(50, 1)]) > 0.55); pits = blur(pits, 1.2)*4; img *= (1 - 0.5*np.clip(pits,0,1))[...,None]
    rust = np.clip(noise(H, W, [(90, 0.6), (24, 0.25), (5, 0.15)]) - 0.66, 0, 1) * 4; rust = np.clip(rust, 0, 1); img = img*(1-0.55*rust[...,None]) + np.array([0.27,0.15,0.08])*0.55*rust[...,None]
    m = np.zeros((H, W), np.float32)
    for i, f in enumerate(masks):
        im = Image.open(f).convert('L')
        if '/greek/' not in f: im = im.filter(ImageFilter.MaxFilter(5))  # a font's hairline thickened to a chisel's cut
        bb = im.getbbox(); im = im.crop(bb); s2 = min((cell-34)/im.width, (cell-34)/im.height)
        im = im.resize((max(1,int(im.width*s2)), max(1,int(im.height*s2))), Image.LANCZOS)
        box = Image.new('L', (cell-20, cell-20), 0); box.paste(im, ((cell-20-im.width)//2, (cell-20-im.height)//2))
        g = np.asarray(box, np.float32)/255
        wear = np.clip(noise(cell-20, cell-20, [(6, 0.6), (2, 0.4)]) * 1.6 - 0.25, 0, 1)  # chipped, uneven cut
        g = g * np.clip(wear*1.6, 0.55, 1)
        x0, y0 = 30 + (i % cols)*cell + 10, 30 + (i//cols)*cell + 10
        m[y0:y0+cell-20, x0:x0+cell-20] = np.maximum(m[y0:y0+cell-20, x0:x0+cell-20], g)
    m = blur(m, 0.6)
    shadow = np.clip(m - shift(m, 2, 2), 0, 1)        # the wall turned from the light (top left edge of the cut)
    litE = np.clip(m - shift(m, -2, -2), 0, 1)        # the wall facing the light (bottom right edge)
    floor = np.array([0.13, 0.12, 0.11]); grime = np.clip(noise(H, W, [(10, 0.7), (3, 0.3)]) - 0.55, 0, 1)*2
    floorc = floor[None,None,:]*(1-grime[...,None]) + np.array([0.24,0.19,0.13])[None,None,:]*grime[...,None]
    img = img*(1-m[...,None]) + floorc*m[...,None]
    img = img*(1 - 0.55*shadow[...,None]); img = img + 0.30*litE[...,None]*np.array([1,0.97,0.9])
    if lit:  # light from inside the groove only, running unevenly along the strokes; never a halo round the plate
        run = noise(H, W, [(30, 0.6), (6, 0.4)]); core = m * np.clip(run*2.2 - 0.85, 0, 1)
        glow = blur(core, 2.0)*0.45 + core*0.75
        col = np.array([0.45, 0.72, 0.92])  # legendary sky blue
        img = img + col[None,None,:]*np.clip(glow,0,1.2)[...,None]*0.9
        pin = (rng.random((H, W)) > 0.9993).astype(np.float32) * (blur(m,6) > 0.05)
        img = img + np.clip(blur(pin,0.5)*4,0,1)[...,None]*col
    edge = np.ones((H, W), np.float32); edge[:6,:]=edge[-6:,:]=edge[:,:6]=edge[:,-6:]=0.55  # a dark worn border
    img *= blur(edge, 5)[...,None]
    return Image.fromarray((np.clip(img,0,1)*255).astype(np.uint8))
for k in ['greek', 'lineara', 'egypt', 'runic']:
    fs = sorted(glob.glob(f'm/{k}/*.png'))
    plate(fs, 6).save(f'plate_{k}.png'); plate(fs[:6], 6, lit=True).save(f'plate_{k}_lit.png')
print('ok')
