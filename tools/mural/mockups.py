# (9.16.1, owner: "my generator is a go. but i think u need to first make mockup pngs for it to improve from"; "I'll just go
# with a ready-to-use pack with ChatGPT") Layout guides for the temple's painted walls, one per wall, at the size ChatGPT
# makes (1536 x 1024 wide, 1024 x 1536 tall), each matched to the wall it will be laid on in the game. They block in
# what a New Kingdom tomb wall holds (references: Tutankhamun's burial chamber KV62, Sennedjem TT1, Nebamun, Nakht, Seti I
# at Abydos): the ceiling band, the kheker frieze, the block borders, the registers with their ground lines, the dado;
# every figure in the canon (head and legs in profile, shoulders frontal) as flat fields of its colours with a thin dark
# outline; empty ruled columns where text goes (the generator writes false hieroglyphs: the game fills them with real
# signs). Every panel begins and ends with a block border, so panels sit side by side without a seam.
# Usage: python3 tools/mural/mockups.py -> docs/v9_record/mural_pack/<panel>/mockup.png
import os, math
from PIL import Image, ImageDraw

OUT = 'docs/v9_record/mural_pack'
SS = 2                                   # drawn at twice the size and reduced, for clean edges
C = dict(ground=(228, 220, 202), line=(92, 44, 30), skin=(160, 72, 44), skinf=(214, 168, 98), osiris=(74, 124, 92),
         white=(240, 236, 226), black=(30, 28, 30), blue=(58, 104, 150), green=(70, 128, 98), red=(170, 58, 40),
         yellow=(212, 172, 70), ochre=(190, 120, 60), slot=(236, 230, 214), wood=(120, 74, 44), gold=(206, 160, 66))

class Wall:
    def __init__(self, W, H):
        self.W, self.H = W, H; self.im = Image.new('RGB', (W * SS, H * SS), C['ground']); self.d = ImageDraw.Draw(self.im)
    def P(self, pts): return [(x * SS, y * SS) for x, y in pts]
    def poly(self, pts, fill, ol=True): self.d.polygon(self.P(pts), fill=fill, outline=C['line'] if ol else None, width=SS * 2 if ol else 0)
    def rect(self, x0, y0, x1, y1, fill, ol=False):
        x0, x1 = sorted((x0, x1)); y0, y1 = sorted((y0, y1))
        if x1 - x0 < 0.5 or y1 - y0 < 0.5: return
        self.d.rectangle([x0 * SS, y0 * SS, x1 * SS, y1 * SS], fill=fill, outline=C['line'] if ol else None, width=SS * 2)
    def ell(self, cx, cy, rx, ry, fill, ol=True): self.d.ellipse([(cx - rx) * SS, (cy - ry) * SS, (cx + rx) * SS, (cy + ry) * SS], fill=fill, outline=C['line'] if ol else None, width=SS * 2)
    def line(self, pts, col, w): self.d.line(self.P(pts), fill=col, width=int(w * SS), joint='curve')
    def limb(self, a, b, w, fill):   # an arm or a leg: a tapered quad with a dark edge
        ax, ay = a; bx, by = b; dx, dy = bx - ax, by - ay; L = math.hypot(dx, dy) or 1; nx, ny = -dy / L, dx / L
        w0, w1 = w / 2, w * 0.36
        self.poly([(ax + nx * w0, ay + ny * w0), (bx + nx * w1, by + ny * w1), (bx - nx * w1, by - ny * w1), (ax - nx * w0, ay - ny * w0)], fill)
    def save(self, name):
        os.makedirs(f'{OUT}/{name}', exist_ok=True)
        self.im.resize((self.W, self.H), Image.LANCZOS).save(f'{OUT}/{name}/mockup.png'); print('mockup', name)

    # ---- the wall's furniture
    def ceiling(self, y0, y1):   # the band under the ceiling: black and blue
        self.rect(0, y0, self.W, y0 + (y1 - y0) * 0.55, C['black']); self.rect(0, y0 + (y1 - y0) * 0.55, self.W, y1, C['blue'])
    def kheker(self, y0, y1, step=26):   # the frieze of bound reed bundles: a stem, two knots, a rounded top, colours in turn
        cols = [C['green'], C['red'], C['blue'], C['yellow']]
        for i, x in enumerate(range(0, self.W + step, step)):
            w = step * 0.62; c = cols[i % 4]; top = y0 + (y1 - y0) * 0.08
            self.poly([(x - w / 2, y1), (x - w / 2, top + w * 0.5), (x - w * 0.25, top), (x + w * 0.25, top), (x + w / 2, top + w * 0.5), (x + w / 2, y1)], c)
            for k in (0.45, 0.6): ky = y0 + (y1 - y0) * k; self.rect(x - w / 2 - 1, ky - 2, x + w / 2 + 1, ky + 2, C['white'])
    def border_h(self, y0, y1, step=22):   # a block border: little rectangles of colour divided by white
        cols = [C['blue'], C['red'], C['green'], C['yellow']]
        self.rect(0, y0, self.W, y1, C['white'])
        for i, x in enumerate(range(0, self.W, step)): self.rect(x + 2, y0 + 2, x + step - 2, y1 - 2, cols[i % 4])
    def border_v(self, x0, x1, y0, y1, step=22):
        cols = [C['blue'], C['red'], C['green'], C['yellow']]
        self.rect(x0, y0, x1, y1, C['white'])
        for i, y in enumerate(range(int(y0), int(y1), step)): self.rect(x0 + 2, y + 2, x1 - 2, min(y1, y + step) - 2, cols[i % 4])
    def ground(self, y, h=7):   # a register's ground line: a band of blue edged in black
        self.rect(0, y, self.W, y + h, C['blue']); self.rect(0, y + h, self.W, y + h + 3, C['black'])
    def dado(self, y0, y1):   # the foot of the wall: bands of red, yellow and black
        k = (y1 - y0); self.rect(0, y0, self.W, y0 + k * 0.12, C['black']); self.rect(0, y0 + k * 0.12, self.W, y0 + k * 0.45, C['red'])
        self.rect(0, y0 + k * 0.45, self.W, y0 + k * 0.55, C['yellow']); self.rect(0, y0 + k * 0.55, self.W, y1, C['black'])
    def columns(self, x0, x1, y0, y1, n):   # empty ruled text columns (the game writes the signs)
        self.rect(x0, y0, x1, y1, C['slot']); w = (x1 - x0) / n
        for i in range(n + 1): self.rect(x0 + i * w - 1, y0, x0 + i * w + 1, y1, C['line'])
        self.rect(x0, y0 - 1, x1, y0 + 1, C['line'])

    # ---- people and gods, in the canon. x: between the feet; gy: the ground line; h: height; f: +1 facing right
    def head(self, cx, cy, u, f, skin, kind='wig'):
        if kind == 'jackal':   # Anubis: a black jackal's head, long snout, tall ears
            self.poly([(cx - 0.45 * u * f, cy + 0.5 * u), (cx - 0.5 * u * f, cy - 0.3 * u), (cx - 0.3 * u * f, cy - 1.35 * u), (cx - 0.1 * u * f, cy - 0.45 * u), (cx + 0.15 * u * f, cy - 1.35 * u), (cx + 0.25 * u * f, cy - 0.35 * u), (cx + 1.05 * u * f, cy + 0.05 * u), (cx + 1.0 * u * f, cy + 0.3 * u), (cx + 0.2 * u * f, cy + 0.35 * u), (cx + 0.1 * u * f, cy + 0.6 * u)], C['black'])
            self.ell(cx + 0.18 * u * f, cy - 0.12 * u, 0.09 * u, 0.06 * u, C['white'], ol=False); return
        if kind == 'ibis':     # Thoth: a black ibis head, long curved bill
            self.ell(cx, cy, 0.42 * u, 0.42 * u, C['black'])
            self.line([(cx + 0.35 * u * f, cy), (cx + 0.9 * u * f, cy + 0.25 * u), (cx + 1.25 * u * f, cy + 0.75 * u)], C['black'], 0.14 * u); return
        self.ell(cx - 0.08 * u * f, cy - 0.02 * u, 0.6 * u, 0.62 * u, C['black'])                       # the wig behind
        self.poly([(cx - 0.62 * u * f, cy), (cx - 0.55 * u * f, cy + 1.05 * u), (cx - 0.1 * u * f, cy + 1.05 * u), (cx - 0.05 * u * f, cy + 0.2 * u)], C['black'])
        self.poly([(cx - 0.05 * u * f, cy - 0.3 * u), (cx + 0.35 * u * f, cy - 0.35 * u), (cx + 0.46 * u * f, cy + 0.05 * u), (cx + 0.58 * u * f, cy + 0.18 * u), (cx + 0.42 * u * f, cy + 0.28 * u), (cx + 0.38 * u * f, cy + 0.5 * u), (cx + 0.1 * u * f, cy + 0.62 * u), (cx - 0.05 * u * f, cy + 0.45 * u)], skin)   # the face in profile: brow, nose, lips, chin
        self.ell(cx + 0.2 * u * f, cy + 0.02 * u, 0.1 * u, 0.05 * u, C['white'], ol=False); self.ell(cx + 0.22 * u * f, cy + 0.02 * u, 0.04 * u, 0.04 * u, C['black'], ol=False)   # the frontal eye
        self.rect(cx - 0.05 * u * f - 0.35 * u, cy - 0.38 * u, cx - 0.05 * u * f + 0.4 * u, cy - 0.3 * u, C['white'])   # the headband
    def crown(self, cx, top, u, f, kind):
        if kind == 'atef':     # Osiris: the white crown between two plumes
            self.poly([(cx - 0.35 * u, top + 0.3 * u), (cx - 0.25 * u, top - 1.6 * u), (cx, top - 2.0 * u), (cx + 0.25 * u, top - 1.6 * u), (cx + 0.35 * u, top + 0.3 * u)], C['white'])
            for s in (-1, 1): self.poly([(cx + s * 0.35 * u, top + 0.3 * u), (cx + s * 0.6 * u, top - 1.7 * u), (cx + s * 0.42 * u, top - 1.7 * u), (cx + s * 0.28 * u, top + 0.1 * u)], C['yellow'])
        elif kind == 'double': # the double crown of a king: the red and the white
            self.poly([(cx - 0.5 * u, top + 0.35 * u), (cx - 0.5 * u, top - 0.45 * u), (cx + 0.55 * u * f, top - 0.45 * u), (cx + 0.55 * u * f, top - 1.0 * u), (cx + 0.75 * u * f, top - 1.0 * u), (cx + 0.7 * u * f, top + 0.35 * u)], C['red'])
            self.poly([(cx - 0.3 * u, top - 0.4 * u), (cx - 0.15 * u, top - 1.5 * u), (cx + 0.15 * u, top - 1.5 * u), (cx + 0.35 * u, top - 0.4 * u)], C['white'])
        elif kind == 'disc':   # a sun disc with a cobra
            self.ell(cx, top - 0.6 * u, 0.55 * u, 0.55 * u, C['red'])
        elif kind == 'nemes':  # the striped royal headcloth
            self.poly([(cx - 0.65 * u * f, top + 0.3 * u), (cx - 0.35 * u * f, top - 0.2 * u), (cx + 0.3 * u * f, top - 0.15 * u), (cx + 0.4 * u * f, top + 0.4 * u), (cx - 0.1 * u * f, top + 0.5 * u), (cx - 0.7 * u * f, top + 1.6 * u), (cx - 0.95 * u * f, top + 1.5 * u)], C['blue'])
            for k in range(4): self.line([(cx - (0.55 - k * 0.15) * u * f, top + (0.05 + k * 0.05) * u), (cx - (0.75 - k * 0.12) * u * f, top + (1.4 - k * 0.1) * u)], C['yellow'], 0.06 * u)
        elif kind == 'feather':
            self.poly([(cx - 0.1 * u, top), (cx - 0.05 * u, top - 1.1 * u), (cx + 0.25 * u * f, top - 1.0 * u), (cx + 0.1 * u, top)], C['white'])
    def collar(self, cx, cy, u):
        for r, c in ((0.95, C['red']), (0.8, C['blue']), (0.62, C['green']), (0.44, C['blue'])):
            self.d.pieslice([(cx - r * u) * SS, (cy - r * u * 0.8) * SS, (cx + r * u) * SS, (cy + r * u * 0.8) * SS], 0, 180, fill=c, outline=C['line'], width=SS)
    def ankh(self, x, y, s, col=None):
        col = col or C['blue']; self.ell(x, y - s * 0.55, s * 0.22, s * 0.3, None if False else C['ground'], ol=False)
        self.d.ellipse([(x - s * 0.22) * SS, (y - s * 0.85) * SS, (x + s * 0.22) * SS, (y - s * 0.25) * SS], outline=col, width=int(s * 0.12 * SS))
        self.line([(x - s * 0.35, y - s * 0.22), (x + s * 0.35, y - s * 0.22)], col, s * 0.12); self.line([(x, y - s * 0.25), (x, y + s * 0.5)], col, s * 0.13)
    def staff(self, x, y0, y1, col=None): self.line([(x, y0), (x, y1)], col or C['wood'], 5); self.line([(x, y1), (x + 10, y1 - 8)], col or C['wood'], 5)

    def person(self, x, gy, h, f=1, skin=None, head='wig', crown=None, arms='forward', dress='kilt', carry=None, staff=False, ankh=False, legs='walk'):
        u = h / 8; skin = skin or C['skin']; cx = x
        sh = gy - 6.6 * u; wa = gy - 4.5 * u; kn = gy - 2.4 * u
        # legs
        if dress != 'mummy':
            if legs == 'walk': back, front = cx - 0.85 * u * f, cx + 0.95 * u * f
            else: back, front = cx - 0.2 * u * f, cx + 0.25 * u * f
            for lx in (back, front):
                self.limb((cx + (lx - cx) * 0.3, wa + 0.6 * u), (lx, gy - 0.25 * u), 0.55 * u, skin)
                self.poly([(lx - 0.25 * u * f, gy - 0.3 * u), (lx + 0.75 * u * f, gy - 0.05 * u), (lx + 0.75 * u * f, gy), (lx - 0.25 * u * f, gy)], skin)
        # body
        if dress == 'mummy':   # Osiris: wrapped in white to the feet, only face and hands showing
            self.poly([(cx - 0.75 * u, sh), (cx + 0.75 * u, sh), (cx + 0.6 * u, gy - 0.4 * u), (cx + 0.75 * u * f, gy), (cx - 0.5 * u, gy), (cx - 0.55 * u, gy - 0.4 * u)], C['white'])
        else:
            self.poly([(cx - 1.1 * u, sh), (cx + 1.1 * u, sh), (cx + 0.6 * u, wa), (cx - 0.6 * u, wa)], skin)
            def hem(a, b, y): return [(max(cx + a * u * f, cx + b * u * f), y), (min(cx + a * u * f, cx + b * u * f), y)]   # right then left, whichever way he faces
            if dress == 'kilt': self.poly([(cx - 0.65 * u, wa), (cx + 0.65 * u, wa)] + hem(1.05, -0.7, kn), C['white'])
            elif dress == 'long':   # a long pleated robe (a woman, a priest)
                self.poly([(cx - 0.65 * u, sh + 0.9 * u), (cx + 0.65 * u, sh + 0.9 * u)] + hem(0.9, -0.7, gy - 0.3 * u), C['white'])
            elif dress == 'leopard':  # the priest's leopard skin over the kilt
                self.poly([(cx - 0.65 * u, wa), (cx + 0.65 * u, wa)] + hem(1.05, -0.7, kn), C['white'])
                self.poly([(cx - 0.9 * u, sh + 0.3 * u), (cx + 0.5 * u, sh + 0.4 * u), (cx + 0.8 * u * f, kn + 0.4 * u), (cx - 0.6 * u, kn + 0.2 * u)], C['yellow'])
            self.rect(cx - 0.65 * u, wa - 0.12 * u, cx + 0.65 * u, wa + 0.12 * u, C['red'])
        # neck, collar, head
        self.rect(cx - 0.22 * u, sh - 0.55 * u, cx + 0.22 * u, sh + 0.1 * u, skin)
        self.collar(cx, sh, u)
        hy = sh - 1.05 * u; self.head(cx + 0.05 * u * f, hy, u, f, skin, head)
        if crown: self.crown(cx + 0.05 * u * f, hy - 0.55 * u, u, f, crown)
        # arms
        sb, sf = (cx - 0.95 * u * f, sh + 0.25 * u), (cx + 0.95 * u * f, sh + 0.25 * u)
        if dress == 'mummy':   # the hands at the breast with crook and flail
            self.line([(cx - 0.5 * u, sh + 0.4 * u), (cx + 0.6 * u, sh + 1.8 * u)], C['yellow'], 0.16 * u); self.line([(cx + 0.5 * u, sh + 0.4 * u), (cx - 0.6 * u, sh + 1.8 * u)], C['blue'], 0.16 * u)
            self.ell(cx - 0.25 * u, sh + 1.0 * u, 0.22 * u, 0.18 * u, skin); self.ell(cx + 0.25 * u, sh + 1.0 * u, 0.22 * u, 0.18 * u, skin)
        elif arms == 'forward':
            self.limb(sb, (cx + 1.6 * u * f, sh + 1.3 * u), 0.42 * u, skin); self.limb(sf, (cx + 2.3 * u * f, sh + 1.0 * u), 0.42 * u, skin)
        elif arms == 'raise':  # adoration: both hands up, palms out
            self.limb(sb, (cx + 1.2 * u * f, sh - 1.3 * u), 0.42 * u, skin); self.limb(sf, (cx + 1.9 * u * f, sh - 0.9 * u), 0.42 * u, skin)
        elif arms == 'mourn':  # a mourner's arms raised over the head
            self.limb(sb, (cx - 0.2 * u * f, sh - 2.2 * u), 0.4 * u, skin); self.limb(sf, (cx + 0.6 * u * f, sh - 2.1 * u), 0.4 * u, skin)
        elif arms == 'hold':   # one hand on a staff ahead, the other down with an ankh
            self.limb(sb, (cx - 0.9 * u * f, wa + 0.5 * u), 0.42 * u, skin); self.limb(sf, (cx + 1.6 * u * f, sh + 0.6 * u), 0.42 * u, skin)
        elif arms == 'lead':   # leading someone by the hand: the front arm reaching forward and down
            self.limb(sb, (cx - 0.9 * u * f, wa + 0.4 * u), 0.42 * u, skin); self.limb(sf, (cx + 2.0 * u * f, sh + 1.7 * u), 0.42 * u, skin)
        if staff: self.staff(cx + 1.7 * u * f, gy, sh - 2.2 * u)
        if ankh: self.ankh(cx - 0.95 * u * f, wa + 0.9 * u, 0.9 * u)
        if carry == 'tray':
            tx = cx + 2.1 * u * f; ty = sh + 0.75 * u; self.rect(tx - 0.8 * u, ty, tx + 0.8 * u, ty + 0.15 * u, C['wood'])
            for k, c in enumerate((C['ochre'], C['red'], C['green'], C['yellow'])): self.ell(tx - 0.55 * u + k * 0.37 * u, ty - 0.22 * u, 0.18 * u, 0.24 * u, c)
        elif carry == 'jar':
            tx = cx + 2.2 * u * f; ty = sh + 0.6 * u; self.ell(tx, ty, 0.35 * u, 0.5 * u, C['blue']); self.rect(tx - 0.15 * u, ty - 0.65 * u, tx + 0.15 * u, ty - 0.45 * u, C['blue'], ol=True)
        return u

    def seated(self, x, gy, h, f=1, skin=None, head='wig', crown=None, mummy=False, throne=True):
        u = h / 8; skin = skin or C['skin']; cx = x
        if throne:   # the block throne on its plinth
            self.rect(cx - 1.6 * u * f if f > 0 else cx - 0.2 * u, gy - 3.2 * u, cx + 0.2 * u if f > 0 else cx + 1.6 * u, gy, C['red'], ol=True)
            self.border_v(min(cx - 1.6 * u * f, cx + 0.2 * u * f), min(cx - 1.6 * u * f, cx + 0.2 * u * f) + 0.5 * u, gy - 3.0 * u, gy - 0.3 * u, step=int(0.5 * u) or 8)
        sh = gy - 5.6 * u; hip = gy - 3.3 * u
        body = C['white'] if mummy else skin
        self.poly([(cx - 0.9 * u, sh), (cx + 0.9 * u, sh), (cx + 0.55 * u, hip), (cx - 0.55 * u, hip)], body)
        self.poly([(cx - 0.55 * u, hip - 0.4 * u), (cx + 1.9 * u * f, hip - 0.3 * u), (cx + 2.0 * u * f, hip + 0.3 * u), (cx - 0.55 * u, hip + 0.35 * u)], C['white'])   # the lap
        self.poly([(cx + 1.6 * u * f, hip + 0.2 * u), (cx + 2.0 * u * f, hip + 0.2 * u), (cx + 2.0 * u * f, gy - 0.2 * u), (cx + 1.6 * u * f, gy - 0.2 * u)], C['white'] if mummy else skin)
        if not mummy: self.poly([(cx + 1.5 * u * f, gy - 0.25 * u), (cx + 2.6 * u * f, gy - 0.05 * u), (cx + 2.6 * u * f, gy), (cx + 1.5 * u * f, gy)], skin)
        self.rect(cx - 0.2 * u, sh - 0.5 * u, cx + 0.2 * u, sh + 0.1 * u, skin); self.collar(cx, sh, u)
        hy = sh - 1.0 * u; self.head(cx + 0.05 * u * f, hy, u, f, skin, head)
        if crown: self.crown(cx + 0.05 * u * f, hy - 0.55 * u, u, f, crown)
        if mummy:
            self.line([(cx - 0.4 * u, sh + 0.4 * u), (cx + 0.6 * u, sh + 1.7 * u)], C['yellow'], 0.15 * u); self.line([(cx + 0.4 * u, sh + 0.4 * u), (cx - 0.6 * u, sh + 1.7 * u)], C['blue'], 0.15 * u)
        else: self.limb((cx + 0.85 * u * f, sh + 0.25 * u), (cx + 1.6 * u * f, hip - 0.5 * u), 0.4 * u, skin)
    def kneel(self, x, gy, h, f=1, skin=None, wings=False, head='wig', crown=None):
        u = h / 8; skin = skin or C['skinf']; cx = x; sh = gy - 4.4 * u; hip = gy - 1.9 * u
        if wings:   # a goddess's wings spread level from her outstretched arms: rows of feathers, the coverts short, the flight feathers long, tapering to the tip
            for sgn in (1, -1):
                ax, ay = cx + 0.9 * u * sgn, sh + 0.3 * u
                rows = ((C['red'], 0.0, 3.2), (C['blue'], 0.55, 4.4), (C['green'], 1.1, 5.4), (C['blue'], 1.65, 6.2))
                for c, dy, L in rows[::-1]:
                    y0 = ay - 0.6 * u + dy * u
                    self.poly([(ax, y0), (ax + sgn * L * u, y0 - 0.35 * u + dy * 0.25 * u), (ax + sgn * L * u, y0 + 0.25 * u + dy * 0.25 * u), (ax, y0 + 0.62 * u)], c)
                    for k in range(1, int(L * 2.2)):   # the feathers' divisions
                        fx = ax + sgn * k * 0.45 * u
                        if abs(fx - ax) < L * u: self.line([(fx, y0 - 0.3 * u * abs(fx - ax) / (L * u) + dy * 0.25 * u * abs(fx - ax) / (L * u) + 0.02 * u), (fx, y0 + 0.6 * u - 0.35 * u * abs(fx - ax) / (L * u))], C['line'], 1.2)
                self.limb((cx + 0.8 * u * sgn, sh + 0.25 * u), (ax + sgn * 1.2 * u, ay - 0.35 * u), 0.4 * u, skin)
        self.poly([(cx - 0.6 * u * f, hip), (cx + 1.4 * u * f, hip + 0.1 * u), (cx + 1.5 * u * f, gy - 0.1 * u), (cx - 0.9 * u * f, gy)], C['white'])   # folded legs in the robe
        self.poly([(cx - 0.9 * u, sh), (cx + 0.9 * u, sh), (cx + 0.6 * u, hip), (cx - 0.6 * u, hip)], C['white'])
        self.rect(cx - 0.2 * u, sh - 0.5 * u, cx + 0.2 * u, sh + 0.1 * u, skin); self.collar(cx, sh, u)
        hy = sh - 1.0 * u; self.head(cx + 0.05 * u * f, hy, u, f, skin, head)
        if crown: self.crown(cx + 0.05 * u * f, hy - 0.55 * u, u, f, crown)
        if not wings: self.limb((cx + 0.85 * u * f, sh + 0.2 * u), (cx + 1.5 * u * f, sh - 1.1 * u), 0.4 * u, skin)
    def bend(self, x, gy, h, f=1, skin=None, tool='hoe'):   # a worker bent over the ground
        u = h / 8; skin = skin or C['skin']; cx = x; hipy = gy - 3.3 * u
        for lx in (cx - 0.6 * u * f, cx + 0.5 * u * f): self.limb((cx, hipy), (lx, gy - 0.2 * u), 0.55 * u, skin)
        self.poly([(cx - 0.6 * u, hipy - 0.4 * u), (cx + 0.7 * u, hipy - 0.4 * u), (cx + 0.6 * u * f, hipy + 1.3 * u), (cx - 0.5 * u * f, hipy + 1.3 * u)], C['white'])
        self.limb((cx, hipy - 0.2 * u), (cx + 2.2 * u * f, hipy - 1.3 * u), 1.1 * u, skin)
        self.head(cx + 2.8 * u * f, hipy - 1.2 * u, u, f, skin)
        self.limb((cx + 1.8 * u * f, hipy - 1.1 * u), (cx + 2.6 * u * f, hipy + 0.9 * u), 0.38 * u, skin)
        if tool == 'hoe': self.line([(cx + 2.6 * u * f, hipy + 0.9 * u), (cx + 3.3 * u * f, gy - 0.1 * u), (cx + 3.7 * u * f, gy - 0.05 * u)], C['wood'], 0.18 * u)
    def boat(self, x0, x1, wy, cabin=True):
        L = x1 - x0; self.poly([(x0, wy - L * 0.16), (x0 + L * 0.12, wy), (x1 - L * 0.12, wy), (x1, wy - L * 0.16), (x1 - L * 0.08, wy - L * 0.07), (x0 + L * 0.08, wy - L * 0.07)], C['yellow'])
        if cabin:   # a shrine on the deck: a small kiosk with a cornice and its door, the sun disc above in its own place
            sx0, sx1, st = x0 + L * 0.44, x0 + L * 0.56, wy - L * 0.2
            self.rect(sx0, st, sx1, wy - L * 0.07, C['white'], ol=True); self.rect(sx0 - L * 0.01, st - L * 0.02, sx1 + L * 0.01, st, C['green'], ol=True)
            self.rect(sx0 + L * 0.03, st + L * 0.03, sx1 - L * 0.03, wy - L * 0.07, C['red'], ol=True)
    def baboon(self, x, gy, s, f=1):   # a seated baboon, upright, its mane over the shoulders, hands on its knees (KV62)
        fur, face = (110, 120, 92), (172, 96, 70)
        self.ell(x - 0.15 * s * f, gy - 0.3 * s, 0.38 * s, 0.3 * s, fur)                                   # haunches
        self.poly([(x - 0.4 * s * f, gy - 0.35 * s), (x - 0.25 * s * f, gy - 0.95 * s), (x + 0.2 * s * f, gy - 1.0 * s), (x + 0.35 * s * f, gy - 0.4 * s)], fur)   # the upright body
        self.ell(x + 0.05 * s * f, gy - 1.0 * s, 0.33 * s, 0.26 * s, fur)                                  # the mane
        self.ell(x + 0.2 * s * f, gy - 1.08 * s, 0.17 * s, 0.15 * s, face); self.ell(x + 0.36 * s * f, gy - 1.04 * s, 0.11 * s, 0.08 * s, face)   # face and muzzle
        self.limb((x + 0.15 * s * f, gy - 0.8 * s), (x + 0.4 * s * f, gy - 0.3 * s), 0.12 * s, fur)        # an arm to the knee
        self.poly([(x + 0.25 * s * f, gy - 0.35 * s), (x + 0.5 * s * f, gy - 0.3 * s), (x + 0.5 * s * f, gy), (x + 0.2 * s * f, gy)], fur)   # the shin
    def papyrus(self, x, gy, h):
        for k in range(-3, 4):
            tx = x + k * h * 0.07; self.line([(x + k * 2, gy), (tx, gy - h)], C['green'], 3)
            self.poly([(tx, gy - h), (tx - h * 0.07, gy - h * 1.08), (tx + h * 0.07, gy - h * 1.08)], C['green'])
    def wheat(self, x, gy, h):
        for k in range(5): tx = x + k * 6; self.line([(tx, gy), (tx + 2, gy - h)], C['yellow'], 3); self.ell(tx + 2, gy - h, 3, 9, C['yellow'], ol=False)
    def scale(self, x, gy, h):   # the balance for weighing the heart
        self.line([(x, gy), (x, gy - h)], C['wood'], 7); self.line([(x - h * 0.42, gy - h * 0.9), (x + h * 0.42, gy - h * 0.9)], C['wood'], 6)
        for s in (-1, 1):
            px = x + s * h * 0.4
            self.line([(px, gy - h * 0.9), (px - h * 0.08, gy - h * 0.55)], C['line'], 2); self.line([(px, gy - h * 0.9), (px + h * 0.08, gy - h * 0.55)], C['line'], 2)
            self.d.pieslice([(px - h * 0.1) * SS, (gy - h * 0.62) * SS, (px + h * 0.1) * SS, (gy - h * 0.48) * SS], 0, 180, fill=C['gold'], outline=C['line'], width=SS * 2)
        self.ell(x - h * 0.4, gy - h * 0.62, h * 0.04, h * 0.05, C['red']); self.crown(x + h * 0.4, gy - h * 0.6, h * 0.05, 1, 'feather')
    def table(self, x, gy, h):   # an offering table piled with bread, fruit and jars
        self.rect(x - h * 0.06, gy - h * 0.55, x + h * 0.06, gy, C['wood'], ol=True); self.rect(x - h * 0.4, gy - h * 0.6, x + h * 0.4, gy - h * 0.55, C['wood'], ol=True)
        for k, c in enumerate((C['ochre'], C['red'], C['green'], C['yellow'], C['ochre'], C['blue'])):
            self.ell(x - h * 0.3 + (k % 3) * h * 0.3, gy - h * 0.68 - (k // 3) * h * 0.14, h * 0.12, h * 0.07, c)

# ================= the panels =================
def corridor_frame(w, note):
    """A tunnel wall section, 7.5 m x 5 m: ceiling band, kheker, block border, two registers on ground lines, the dado; a
    block border at each end so sections sit side by side."""
    w.ceiling(0, 34); w.kheker(34, 120); w.border_h(120, 138)
    w.ground(560, 8); w.dado(910, 1024)
    w.border_v(0, 26, 138, 910); w.border_v(w.W - 26, w.W, 138, 910)
    return dict(r1=(150, 556), r2=(575, 906))

def p_procession():
    w = Wall(1536, 1024); R = corridor_frame(w, '')
    gy = 556; w.columns(40, 150, 160, gy - 10, 3)
    for i, x in enumerate((250, 470, 690, 910, 1130)): w.person(x, gy, 360, 1, carry=['tray', 'jar'][i % 2], dress=['kilt', 'long'][i % 2 if i else 0], skin=C['skin'] if i % 2 == 0 else C['skinf'])
    w.columns(1290, 1500, 160, gy - 10, 5)
    gy = 906
    for i, x in enumerate((90, 190, 290, 390, 490)): w.person(x, gy, 300, 1, arms='mourn', dress='long', skin=C['skinf'] if i % 2 else C['skin'], legs='stand')
    w.columns(600, 720, 590, gy - 10, 3)
    w.boat(780, 1480, gy - 30); w.seated(1130, gy - 140, 170, 1, mummy=True, throne=False, skin=C['osiris'], crown='atef')
    w.save('01_corridor_procession')

def p_sunboat():
    w = Wall(1536, 1024); corridor_frame(w, '')
    gy = 556; w.columns(40, 200, 160, gy - 10, 4)
    w.boat(260, 1260, gy - 40)
    w.crown(760, gy - 150, 60, 1, 'disc')
    for i, x in enumerate((470, 600, 920, 1050)): w.seated(x, gy - 110, 200, 1, skin=C['skin'] if i % 2 else C['skinf'], throne=False, crown=['disc', None, 'feather', None][i])
    w.columns(1300, 1500, 160, gy - 10, 5)
    gy = 906
    for k in range(6):   # compartments of baboons, as in Tutankhamun's chamber
        x0 = 40 + k * 245; w.rect(x0, 580, x0 + 235, gy - 6, C['yellow'], ol=True); w.baboon(x0 + 110, gy - 12, 230)
        w.columns(x0 + 10, x0 + 60, 590, gy - 210, 1)
    w.save('02_corridor_sunboat')

def p_fields():
    w = Wall(1536, 1024); corridor_frame(w, '')
    gy = 556
    w.papyrus(140, gy - 60, 330); w.papyrus(1300, gy - 60, 320)
    w.rect(240, gy - 70, 1240, gy - 10, C['blue'])   # the river
    w.boat(380, 860, gy - 60, cabin=False); w.person(600, gy - 95, 330, 1, arms='raise')
    w.kneel(780, gy - 95, 180, 1); w.columns(960, 1180, 170, 330, 4)
    gy = 906
    for x in (120, 380, 640): w.bend(x, gy, 300, 1)
    for x in (900, 960, 1020, 1080, 1140, 1200, 1260, 1320, 1380, 1440): w.wheat(x, gy, 180)
    w.save('03_corridor_fields')

def p_chamber():
    w = Wall(1536, 1024)
    w.ceiling(0, 30); w.kheker(30, 110); w.border_h(110, 126); w.dado(930, 1024); w.ground(918, 10)
    w.border_v(0, 24, 126, 918); w.border_v(w.W - 24, w.W, 126, 918)
    gy = 918
    w.columns(60, 1480, 140, 260, 28)
    w.person(330, gy, 620, 1, head='jackal', arms='lead', ankh=True, skin=C['skin'])                   # Anubis leads the king
    w.person(620, gy, 600, 1, arms='forward', crown='nemes', skin=C['skin'])
    w.table(900, gy, 300)
    w.seated(1180, gy, 640, -1, mummy=True, skin=C['osiris'], crown='atef')                            # Osiris enthroned
    w.save('04_chamber_gods')

def hall_frame(w):
    w.ceiling(0, 28); w.kheker(28, 100); w.border_h(100, 116)
    w.ground(470, 8); w.dado(940, 1024); w.ground(930, 8)
    w.border_v(0, 24, 116, 930); w.border_v(w.W - 24, w.W, 116, 930)

def p_judgement():
    w = Wall(1536, 1024); hall_frame(w)
    gy = 466
    for i, x in enumerate(range(120, 1440, 160)): w.seated(x, gy, 260, 1, skin=C['skin'] if i % 2 else C['skinf'], crown='feather', throne=False)   # the judges
    gy = 930
    w.person(170, gy, 430, 1, arms='raise', dress='long')                         # the dead, brought in
    w.person(400, gy, 450, 1, head='jackal', arms='lead')                          # Anubis
    w.scale(700, gy, 360)
    w.person(1000, gy, 450, -1, head='ibis', arms='forward')                       # Thoth writes the result
    w.columns(1120, 1460, 500, 920, 7)
    w.save('05_hall_judgement')

def p_winged():
    w = Wall(1536, 1024); hall_frame(w)
    gy = 466; w.boat(160, 980, gy - 30); w.crown(560, gy - 120, 60, 1, 'disc')
    for x in (380, 760): w.seated(x, gy - 90, 180, 1, throne=False, skin=C['skinf'])
    w.columns(1040, 1480, 130, gy - 10, 9)
    gy = 930
    w.person(220, gy, 460, 1, arms='raise', crown='double')                          # the king offering
    w.kneel(768, gy, 480, 1, wings=True, crown='disc')                               # the winged goddess
    w.seated(1300, gy, 470, -1, mummy=True, skin=C['osiris'], crown='atef')
    w.save('06_hall_winged')

def tower(w):
    w.rect(0, 0, w.W, 40, C['black']); w.kheker(40, 140, step=30); w.border_h(140, 160); w.dado(1430, 1536); w.ground(1420, 10)
    w.border_v(0, 26, 160, 1420); w.border_v(w.W - 26, w.W, 160, 1420)

def p_facade_god():
    w = Wall(1024, 1536); tower(w)
    w.columns(70, 950, 180, 470, 12)
    w.person(470, 1420, 860, -1, arms='hold', staff=True, ankh=True, crown='atef', skin=C['osiris'])   # the god, facing the gate
    w.save('07_facade_god')

def p_facade_king():
    w = Wall(1024, 1536); tower(w)
    w.columns(70, 950, 180, 470, 12)
    w.person(540, 1420, 860, 1, arms='forward', carry='tray', crown='double')   # the king, bringing offerings to the god
    w.save('08_facade_king')

if __name__ == '__main__':
    for fn in (p_procession, p_sunboat, p_fields, p_chamber, p_judgement, p_winged, p_facade_god, p_facade_king): fn()
