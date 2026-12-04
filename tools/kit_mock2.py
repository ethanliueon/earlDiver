# (9.7.0) The style sheet and the two mock screens rebuilt from the owner's own generated pieces (owner: steel, "go
# ahead"): the frame from docs/v9_record/owner_984_frame.webp (cut by tools/kit_frame9_mock.py), the buttons, tabs, slot,
# well, money box, close and divider cut from his steel sheet docs/v9_record/owner_981_1.webp. Mock-ups only.
# Usage: python3 tools/kit_mock2.py  (writes docs/v9_record/mine_kit2_*.png; needs the scratchpad's item pictures)
import sys, json
import numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, '/home/user/earldiver/tools'); import kit_frame9_mock as F
S = '/tmp/claude-0/-home-user-earldiver/b41c1f7e-0b97-5070-b71a-d1c24bdba339/scratchpad/'
OUT = '/home/user/earldiver/docs/v9_record/'
SC = lambda sz, w='700': ImageFont.truetype(S + ('alegsc%s.ttf' % w if w else 'alegsc.ttf'), sz)
TX = lambda sz: ImageFont.truetype(S + 'fonts/Alegreya[wght].ttf', sz)
BONE, DIM, BOARD = (226, 218, 200), (160, 154, 140), (12, 16, 24)
RAR = {'common': (186, 188, 184), 'rare': (128, 176, 112), 'unique': (169, 135, 198), 'exotic': (132, 160, 255),
       'legendary': (150, 212, 240), 'mythical': (206, 228, 255)}
CODE2NEW = {'common': 'common', 'uncommon': 'rare', 'rare': 'unique', 'exotic': 'exotic', 'legendary': 'legendary', 'mythical': 'mythical'}
items = {x['id']: x for x in json.load(open(S + 'items/items.json'))}
pic = lambda i: Image.open(S + 'items/%s.png' % i).convert('RGBA')

def cut(name):
    """a piece of the owner's sheet with its dark ground taken away, trimmed to itself"""
    a = np.asarray(Image.open(S + 'up/pieces/%s.png' % name).convert('RGB')).astype(float)
    bgc = np.median(np.concatenate([a[:2].reshape(-1, 3), a[-2:].reshape(-1, 3), a[:, :2].reshape(-1, 3), a[:, -2:].reshape(-1, 3)]), axis=0)
    d = np.sqrt(((a - bgc) ** 2).sum(axis=2)); al = np.clip((d - 6) / 14, 0, 1)
    im = Image.fromarray(np.dstack([a, al * 255]).astype(np.uint8), 'RGBA'); return im.crop(im.getbbox())
P = {k: cut(k) for k in ('btn_red', 'btn_red_down', 'btn_grey', 'btn_grey_down', 'tab_red', 'tab_grey', 'well', 'slot', 'money', 'close', 'close_bare', 'divider')}

def three(im, w, h, cap=None):
    """a plate stretched sideways by its middle only, its ends kept (the light and wear of its ends stay true)"""
    k = h / im.height; cap = cap or int(im.height * 0.55); cw = int(cap * k)
    l = im.crop((0, 0, cap, im.height)).resize((cw, h), Image.LANCZOS); r = im.crop((im.width - cap, 0, im.width, im.height)).resize((cw, h), Image.LANCZOS)
    m = im.crop((cap, 0, im.width - cap, im.height)).resize((max(1, w - 2 * cw), h), Image.LANCZOS)
    out = Image.new('RGBA', (w, h)); out.alpha_composite(l, (0, 0)); out.alpha_composite(m, (cw, 0)); out.alpha_composite(r, (w - cw, 0)); return out

def spaced(d, xy, t, f, fill, sp=0.06, anchor='l'):
    x, y = xy; w = sum(d.textlength(c, font=f) for c in t) + sp * f.size * (len(t) - 1)
    if anchor == 'c': x -= w / 2
    if anchor == 'r': x -= w
    for c in t: d.text((x, y), c, font=f, fill=fill); x += d.textlength(c, font=f) + sp * f.size

def plate(bg, name, x, y, w, h, text=None, f=None, col=BONE):
    bg.alpha_composite(three(P[name], w, h), (x, y))
    if text: spaced(ImageDraw.Draw(bg), (x + w / 2, y + h / 2 - f.size * 0.62), text, f, col, 0.08, 'c')

def panel(bg, x0, y0, x1, y1, k=0.42, legendary=False, seed=2):
    ImageDraw.Draw(bg).rectangle([x0, y0, x1, y1], fill=BOARD + (250,))
    fr = F.panel(x1 - x0, y1 - y0, k, legendary, seed, board=None); bg.alpha_composite(fr, (x0, y0))

def fitpic(im, w, h):
    im = im.crop(im.getbbox()); im.thumbnail((w, h), Image.LANCZOS); return im

def scene(W, H):
    yy, xx = np.mgrid[0:H, 0:W]; r = np.hypot((xx - W / 2) / (W * 0.7), (yy - H / 2) / (H * 0.8)); k = np.clip(1 - r, 0, 1)[..., None]
    c = np.array([6, 9, 14]) * (1 - k) + np.array([16, 22, 32]) * k
    return Image.fromarray(np.dstack([c, np.full((H, W), 255)]).astype('uint8'), 'RGBA')

def kindline(d, cx, y, rar, kind, f):
    a = rar.upper(); b = ' ' + kind.upper(); wa = d.textlength(a, font=f); wb = d.textlength(b, font=f); x = cx - (wa + wb) / 2
    d.text((x, y), a, font=f, fill=RAR[rar]); d.text((x + wa, y), b, font=f, fill=DIM)

def wrap(d, text, f, width):
    lines, line = [], ''
    for w_ in text.split():
        t = (line + ' ' + w_).strip()
        if d.textlength(t, font=f) > width: lines.append(line); line = w_
        else: line = t
    return lines + [line]

def shop():
    W, H = 1688, 780; bg = scene(W, H); d = ImageDraw.Draw(bg)
    port = fitpic(Image.open('/home/user/earldiver/assets/people/margaret.png').convert('RGBA'), 300, 560); bg.alpha_composite(port, (10, H - port.height - 6))
    gx0, gy0, gx1, gy1 = 340, 128, 1040, 640
    panel(bg, gx0, gy0, gx1, gy1, seed=4)
    tw = 124; tx = gx0 + 40
    for i, cn in enumerate(['For you', 'Fins', 'Suits', 'Nets', 'Air']):
        bg.alpha_composite(P['tab_red' if i == 0 else 'tab_grey'].resize((tw, 46), Image.LANCZOS), (tx + i * (tw + 6), gy0 - 44))
        spaced(d, (tx + i * (tw + 6) + tw / 2, gy0 - 44 + 23 - 21 * 0.62 + 1), cn.upper(), SC(21), BONE if i == 0 else DIM, 0.06, 'c')
    plate(bg, 'btn_grey', (gx0 + gx1) // 2 - 200, 6, 400, 56, "MARGARET'S HUT", SC(30))
    ids = ['rubber', 'reeffin', 'oarcrest', 'dry', 'rebreather', 'oldskin']; ww, wh = 180, 184
    sx = gx0 + (gx1 - gx0 - 3 * ww - 2 * 44) // 2; sy = gy0 + 58
    for n, i in enumerate(ids):
        it = items[i]; x = sx + (n % 3) * (ww + 44); y = sy + (n // 3) * (wh + 52); rr = CODE2NEW[it['rarity']]
        bg.alpha_composite(P['well'].resize((ww, wh), Image.LANCZOS), (x, y))
        p = fitpic(pic(i), ww - 40, wh - 80); bg.alpha_composite(p, (x + ww // 2 - p.width // 2, y + wh // 2 - p.height // 2 - 6))
        if rr != 'common':
            nm = it['name'] if len(it['name']) < 20 else it['name'][:18] + '…'; spaced(d, (x + ww / 2, y - 26), nm.upper(), SC(18), RAR[rr], 0.05, 'c')
        spaced(d, (x + ww - 14, y + wh - 40), '$' + f"{it['price']:,}", SC(24), (214, 206, 186), 0.02, 'r')
    dx0, dy0, dx1, dy1 = 1130, 60, 1630, 730; it = items['oarcrest']
    panel(bg, dx0, dy0, dx1, dy1, legendary=True, seed=7)
    spaced(d, ((dx0 + dx1) / 2, dy0 + 30), it['name'].upper(), SC(34), RAR['legendary'], 0.06, 'c')
    kindline(d, (dx0 + dx1) / 2, dy0 + 76, 'legendary', 'fins', SC(22, ''))
    p = fitpic(pic('oarcrest'), 340, 140); bg.alpha_composite(p, (int((dx0 + dx1) / 2 - p.width / 2), dy0 + 112))
    dv = P['divider'].resize((dx1 - dx0 - 40, int(P['divider'].height * (dx1 - dx0 - 40) / P['divider'].width)), Image.LANCZOS); bg.alpha_composite(dv, (dx0 + 20, dy0 + 284))
    spaced(d, (dx0 + 40, dy0 + 248), 'SPEED +24 %', SC(24), BONE, 0.04); spaced(d, (dx1 - 40, dy0 + 248), 'AIR −6 %', SC(24), BONE, 0.04, 'r')
    y = dy0 + 322; ft = TX(24)
    for l in wrap(d, it['line'], ft, dx1 - dx0 - 80): d.text((dx0 + 40, y), l, font=ft, fill=(214, 206, 190)); y += 34
    y += 16; d.text((dx0 + 40, y), 'Tidecall III', font=SC(24), fill=RAR['legendary']); d.text((dx0 + 40 + d.textlength('Tidecall III  ', font=SC(24)), y + 2), 'fish come to the lamp', font=TX(23), fill=DIM)
    plate(bg, 'btn_red', dx0 + 70, dy1 - 100, dx1 - dx0 - 140, 66, 'BUY  $4,050,000', SC(30))
    plate(bg, 'btn_red', gx0 + 10, gy1 + 44, 170, 58, 'BUY', SC(28)); plate(bg, 'btn_grey', gx0 + 196, gy1 + 44, 170, 58, 'SELL', SC(28), DIM)
    bg.alpha_composite(three(P['money'], 280, 56), (gx1 - 280, gy1 + 44)); spaced(d, (gx1 - 26, gy1 + 56), '$250,000', SC(28), (214, 206, 186), 0.03, 'r')
    cl = P['close'].resize((54, 54), Image.LANCZOS); bg.alpha_composite(cl, (dx1 - 54 - 30, dy0 + 26))
    bg.convert('RGB').save(OUT + 'mine_kit2_shop.png')
    bg.crop((990, 40, 1688, 420)).resize((1047, 570), Image.LANCZOS).convert('RGB').save(OUT + 'mine_kit2_zoom.png')

def card():
    W, H = 1688, 780; bg = scene(W, H); it = items['rebreather']; ft = TX(23); x0, x1 = 540, 1150
    lines = wrap(ImageDraw.Draw(bg), it['line'], ft, x1 - x0 - 90); y0 = 22; ty = y0 + 420; y1 = ty + len(lines) * 30 + 112
    panel(bg, x0, y0, x1, y1, seed=9); d = ImageDraw.Draw(bg)
    spaced(d, ((x0 + x1) / 2, y0 + 30), 'CLEARANCE DIVER’S', SC(30), RAR['exotic'], 0.05, 'c'); spaced(d, ((x0 + x1) / 2, y0 + 66), 'REBREATHER SUIT', SC(30), RAR['exotic'], 0.05, 'c')
    kindline(d, (x0 + x1) / 2, y0 + 108, 'exotic', 'suit', SC(22, ''))
    p = fitpic(pic('rebreather'), 380, 150); bg.alpha_composite(p, (int((x0 + x1) / 2 - p.width / 2), y0 + 148))
    dv = P['divider'].resize((x1 - x0 - 40, int(P['divider'].height * (x1 - x0 - 40) / P['divider'].width)), Image.LANCZOS); bg.alpha_composite(dv, (x0 + 20, y0 + 338))
    spaced(d, (x0 + 44, y0 + 302), 'HEALTH 620', SC(24), BONE, 0.04); spaced(d, (x1 - 44, y0 + 302), 'RATED 2,400 M', SC(24), BONE, 0.04, 'r')
    t = P['tab_red'].transpose(Image.FLIP_TOP_BOTTOM).resize((200, 44), Image.LANCZOS); bg.alpha_composite(t, (int((x0 + x1) / 2 - 100), y0 + 356))
    spaced(d, ((x0 + x1) / 2, y0 + 356 + 22 - 20 * 0.62 - 2), 'COMPARE', SC(20), BONE, 0.08, 'c')
    for i, l in enumerate(lines): d.text((x0 + 46, ty + i * 30), l, font=ft, fill=(214, 206, 190))
    plate(bg, 'btn_red', x0 + 160, y1 - 88, x1 - x0 - 320, 60, 'EQUIP', SC(30))
    cl = P['close'].resize((50, 50), Image.LANCZOS); bg.alpha_composite(cl, (x1 - 50 - 30, y0 + 26))
    bg.convert('RGB').save(OUT + 'mine_kit2_card.png')

def sheet():
    W, H = 1800, 1600; bg = Image.new('RGBA', (W, H), (9, 12, 18, 255)); d = ImageDraw.Draw(bg)
    def head(t, y): spaced(d, (40, y), t, SC(30), BONE, 0.12); d.line([(40, y + 44), (W - 40, y + 44)], fill=(60, 62, 66), width=2)
    def lab(t, x, y): spaced(d, (x, y), t.upper(), SC(18, ''), DIM, 0.08)
    spaced(d, (40, 26), 'HATCHETFISH  ·  THE KIT', SC(40, '800'), BONE, 0.14)
    d.text((40, 82), "Every panel, card and shop is built only from these parts. The owner's steel.", font=TX(24), fill=DIM)
    y = 140; head('FRAMES', y); y += 70; x = 40
    for (w, h, k, leg, lbl) in ((360, 300, 0.42, False, 'panel'), (360, 300, 0.42, True, 'legendary'), (220, 220, 0.34, False, 'card'), (140, 140, 0.26, False, 'small: slots, chips')):
        panel(bg, x, y, x + w, y + h, k, leg, seed=x); lab(lbl, x, y + h + 10); x += w + 50
    y += 360; head('DIVIDER AND TABS', y); y += 70
    bg.alpha_composite(P['divider'].resize((480, int(P['divider'].height * 480 / P['divider'].width)), Image.LANCZOS), (40, y + 20)); lab('divider', 40, y + 60)
    bg.alpha_composite(P['tab_red'].resize((220, 70), Image.LANCZOS), (600, y)); lab('tab, chosen', 600, y + 80)
    bg.alpha_composite(P['tab_grey'].resize((220, 70), Image.LANCZOS), (860, y)); lab('tab', 860, y + 80)
    y += 150; head('BUTTONS AND WELLS', y); y += 70; x = 40
    for n, lbl in (('btn_red', 'action'), ('btn_red_down', 'pressed'), ('btn_grey', 'plain'), ('btn_grey_down', 'pressed')):
        bg.alpha_composite(three(P[n], 280, 64), (x, y)); lab(lbl, x, y + 74); x += 310
    y += 130; x = 40
    for n, lbl, sz in (('well', 'item well', (170, 170)), ('slot', 'empty slot', (130, 130)), ('money', 'money box', None), ('close', 'close', (100, 100)), ('close_bare', 'close (bare)', (100, 100))):
        im = three(P[n], 300, 64) if sz is None else P[n].resize(sz, Image.LANCZOS)
        bg.alpha_composite(im, (x, y)); lab(lbl, x, y + im.height + 10); x += im.width + 50
    y += 240; head('TYPE AND COLOUR', y); y += 70
    spaced(d, (40, y), 'OARFISH CREST', SC(40), RAR['legendary'], 0.06); lab('names, titles: Alegreya SC, spaced', 40, y + 54)
    kindline(d, 600, y + 8, 'legendary', 'fins', SC(24, '')); lab('kind line', 520, y + 54)
    spaced(d, (790, y + 4), 'BUY  $2,600', SC(30), BONE, 0.08); lab('buttons, figures', 790, y + 54)
    d.text((40, y + 100), 'Split blades with a quiet edge. The reef does not hear them.', font=TX(28), fill=(214, 206, 190)); lab('descriptions, dialogue, notes: Alegreya', 40, y + 146)
    x = 1000
    for nm, c in (('board', BOARD), ('frame', (122, 118, 110)), ('blood red', (70, 14, 13)), ('plain', (38, 38, 40)), ('bone', BONE), ('living light', (110, 170, 210))):
        d.rectangle([x, y, x + 96, y + 60], fill=c, outline=(70, 72, 76)); lab(nm, x, y + 68); x += 126
    x = 1000
    for r in ('common', 'rare', 'unique', 'exotic', 'legendary', 'mythical'):
        d.rectangle([x, y + 110, x + 96, y + 140], fill=RAR[r]); lab(r, x, y + 148); x += 126
    bg.crop((0, 0, W, y + 190)).convert('RGB').save(OUT + 'mine_kit2_sheet.png')

shop(); card(); sheet(); print('ok')
