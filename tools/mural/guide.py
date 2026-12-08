# (9.16.1, owner: "please make another reference pdf training and png for chat gpt, using the 2 ones that works so far")
# The second round of the mural pack. The two walls ChatGPT painted well (01 the procession, 02 the sun boat; kept in
# docs/v9_record/mural_back) become the style anchor every remaining wall is matched to:
#   style_reference.png   the two approved walls, one above the other, at full size, with no writing on it (any words in
#                         a picture given to a generator tend to be copied into its result)
#   mural_guide.pdf       for the owner: the two approved walls, what makes them right, what went wrong (several walls in
#                         one picture), the steps, then a page per remaining wall with its mock-up, references and prompt
#   <wall>/prompt.txt     rewritten for walls 03-08 to attach the style reference second and match it
# Usage: python3 tools/mural/guide.py
import io, os, re, shutil, tempfile
from PIL import Image
from fontTools.ttLib import TTFont
from reportlab.lib.pagesizes import A4, landscape
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont as RLFont
from reportlab.lib.utils import ImageReader

PACK, BACK = 'docs/v9_record/mural_pack', 'docs/v9_record/mural_back'
TODO = ['03_corridor_fields', '04_chamber_gods', '05_hall_judgement', '06_hall_winged', '07_facade_god', '08_facade_king']
TITLE = {'03_corridor_fields': 'Corridor: marshes and fields', '04_chamber_gods': 'Chamber: Anubis leads the king to Osiris',
         '05_hall_judgement': 'Hall: the weighing of the heart', '06_hall_winged': 'Hall: the winged goddess',
         '07_facade_god': 'Front, left tower: the god', '08_facade_king': 'Front, right tower: the king'}
EXTRA = {'06_hall_winged': " Draw the goddess's wings as real outspread wings of long layered feathers, sweeping out and slightly down from her arms, not as flat stacked bars.",
         '07_facade_god': " The god is tall and slender, as the figures in the second image.",
         '08_facade_king': " The king is tall and slender, as the figures in the second image."}

# ---- the style reference: the two approved walls, stacked, full size
a = Image.open(f'{BACK}/01_corridor_procession.png').convert('RGB'); b = Image.open(f'{BACK}/02_corridor_sunboat.png').convert('RGB')
ref = Image.new('RGB', (1536, 2048 + 16), (20, 20, 20)); ref.paste(a, (0, 0)); ref.paste(b, (0, 1024 + 16))
ref.save(f'{PACK}/style_reference.png'); print('style_reference.png')

# ---- the prompts for the remaining walls
# each wall's scene, as written for round one (kept here: the prompts are rewritten from them)
SCENES = {
 "03_corridor_fields": "Scene: two registers. Upper: the marshes: a papyrus thicket at each end, a river between, a man standing in a light reed skiff with a throwing stick raised, a small kneeling figure in the boat, birds rising from the papyrus; one empty text block. Lower: three men bent over hoeing the ground, then a field of tall ripe wheat, as in Sennedjem's fields of the afterlife.",
 "04_chamber_gods": "Scene: one tall register under a long row of empty text columns. Left: jackal-headed Anubis, an ankh in his hand, leading the king (striped blue and gold nemes headcloth, white kilt) toward the right. In the middle an offering table piled with bread, fruit and jars. Right: Osiris enthroned facing left: green face and hands, white mummy wrappings, the tall white atef crown with its two plumes, crook and flail crossed on his chest, on a red block throne edged with a block border.",
 "05_hall_judgement": "Scene: the weighing of the heart. Upper register: a row of nine seated judges, each with a feather on the head. Lower register: the dead man in white with his hands raised, jackal-headed Anubis leading him to a great balance where his heart is weighed against the feather of truth, ibis-headed Thoth on the other side recording it; on the right a block of empty text columns.",
 "06_hall_winged": "Scene: upper register: the boat of the sun with a shrine and two seated gods, a block of empty text columns on the right. Lower register: in the centre a kneeling goddess with a red sun disc on her head, her arms outstretched into great wings, the feathers in rows of red, blue and green; on the left the king in the double crown raising his hands to her; on the right Osiris enthroned facing left (green face, white wrappings, atef crown, crook and flail, red throne).",
 "07_facade_god": "Scene: one great standing god filling the wall, facing left, under a block of empty text columns: green skin, tall white atef crown with two plumes, broad collar, white kilt, a tall staff held in front and an ankh in the lowered hand. This is painted on the stone of a temple gateway's left tower.",
 "08_facade_king": "Scene: one great standing king filling the wall, facing right, under a block of empty text columns: red-brown skin, the double crown (red and white), broad collar, white kilt, holding out a tray of offerings toward the gateway. This is painted on the stone of a temple gateway's right tower, facing the god on the left tower."
}
for n in TODO:
    d = f'{PACK}/{n}'; refs = sorted(f for f in os.listdir(d) if f.startswith('ref_'))
    if os.path.exists(f'{d}/style_reference.png'): os.remove(f'{d}/style_reference.png')   # one copy, at the pack's top (six copies made the pack 79 MB)
    size = '1024 x 1536 (portrait 2:3)' if n.startswith('07') or n.startswith('08') else '1536 x 1024 (landscape 3:2)'
    txt = (f"Start a new chat. Attach, in this order: mockup.png, style_reference.png (at the top of the pack), " + ", ".join(refs) + ".\n"
           f"Make ONE image, {size}.\n\nPaste this:\n\n"
           "Paint this wall. The first image is the layout guide. The second image shows two finished walls of the same tomb: "
           "paint this one exactly as they are painted (the same line weight and outlines, the same colours and paint, the same "
           "fine detail in collars, linen and wigs, the same plaster ground, the same frieze, borders and dado). The other "
           f"images are the real tomb paintings they follow. {SCENES[n]}{EXTRA.get(n, '')}\n\n"
           "Rules: keep the layout of the first image exactly: the same figures in the same places, poses and sizes, the same bands "
           "at the top and the bottom, the same block borders at both ends. Paint this one wall only, filling the whole image: "
           "never several walls or a sheet of walls in one picture. Leave the ruled text columns empty: no hieroglyphs, letters "
           "or symbols in them or anywhere else. Perfectly flat and face-on, evenly lit: no perspective, no shadows, no frame, "
           "no photo look, no cracks, damage or ageing.\n")
    open(f'{d}/prompt.txt', 'w').write(txt)

# ---- the guide
tmp = tempfile.gettempdir()
for w, nm in ((400, 'AlegSC'), (700, 'AlegSCb')):
    p = os.path.join(tmp, f'{nm}.ttf'); f = TTFont(f'assets/fonts/alegreya-sc-latin-{w}-normal.woff2'); f.flavor = None; f.save(p); pdfmetrics.registerFont(RLFont(nm, p))
PW, PH = landscape(A4); M = 34
INK, PAPER, DIM, RED = (0.12, 0.11, 0.1), (0.95, 0.93, 0.88), (0.4, 0.38, 0.35), (0.62, 0.16, 0.12)
c = canvas.Canvas(f'{PACK}/mural_guide.pdf', pagesize=(PW, PH)); c.setTitle('The temple’s painted walls: guide for ChatGPT')
def page(title, sub=None):
    c.setFillColorRGB(*PAPER); c.rect(0, 0, PW, PH, fill=1, stroke=0)
    c.setFillColorRGB(*INK); c.setFont('AlegSCb', 20); c.drawString(M, PH - M - 12, title)
    if sub: c.setFont('AlegSC', 11); c.setFillColorRGB(*DIM); c.drawString(M, PH - M - 30, sub)
def img(path_or_im, x, y, w, h=None, frame=True):
    im = Image.open(path_or_im) if isinstance(path_or_im, str) else path_or_im
    if h is None: h = w * im.height / im.width
    else:
        k = min(w / im.width, h / im.height); w2, h2 = im.width * k, im.height * k; x += (w - w2) / 2; y += (h - h2) / 2; w, h = w2, h2
    q = im.convert('RGB'); k = min(1.0, (w * 2.6) / q.width); q = q.resize((max(1, int(q.width * k)), max(1, int(q.height * k))), Image.LANCZOS) if k < 1 else q
    buf = io.BytesIO(); q.save(buf, 'JPEG', quality=84); buf.seek(0)   # (a picture at about 190 dpi, as a JPEG: the guide was 44 MB uncompressed)
    c.drawImage(ImageReader(buf), x, y, w, h)
    if frame: c.setStrokeColorRGB(*DIM); c.setLineWidth(0.5); c.rect(x, y, w, h, fill=0, stroke=1)
    return w, h
def para(text, x, y, w, size=10.5, font='AlegSC', lead=None, col=INK):
    lead = lead or size * 1.35; c.setFont(font, size); c.setFillColorRGB(*col)
    for block in text.split('\n'):
        words = block.split(' '); line = ''
        for wd in words:
            t = (line + ' ' + wd).strip()
            if pdfmetrics.stringWidth(t, font, size) > w and line: c.drawString(x, y, line); y -= lead; line = wd
            else: line = t
        c.drawString(x, y, line); y -= lead
    return y
# 1: the approved walls
page('The temple’s painted walls', 'Round two. These two walls came out right: every other wall must look like them.')
W2 = (PW - 3 * M) / 2
for i, (p_, cap) in enumerate(((f'{BACK}/01_corridor_procession.png', '01  Corridor: the procession'), (f'{BACK}/02_corridor_sunboat.png', '02  Corridor: the sun boat'))):
    x = M + i * (W2 + M); _, h = img(p_, x, PH - M - 60 - W2 * 2 / 3, W2); c.setFont('AlegSCb', 12); c.setFillColorRGB(*INK); c.drawString(x, PH - M - 76 - W2 * 2 / 3, cap)
para('Approved. Kept in the game’s files as they are. style_reference.png (in the pack) is these two, one above the other: attach it to every remaining chat, second, after the mock-up.', M, PH - M - 110 - W2 * 2 / 3, PW - 2 * M, 12)
c.showPage()
# 2: what makes them right / what went wrong
page('What makes them right', 'Point ChatGPT back to these when a result drifts.')
crops = [((440, 110, 720, 390), a, 'Figures: thin dark outlines, beaded collars, pleated linen, canon pose'),
         ((0, 0, 520, 250), a, 'Frieze and block borders, kept as in the mock-up'),
         ((40, 600, 520, 1000), b, 'Fine painted detail inside the shapes: fur, feathers, wig strands'),
         ((1230, 100, 1536, 560), b, 'Text columns left empty: the game writes real hieroglyphs there')]
cw = (PW - 5 * M) / 4
for i, (box, src, cap) in enumerate(crops):
    x = M + i * (cw + M); img(src.crop(box), x, PH - M - 70 - cw, cw, cw); para(cap, x, PH - M - 88 - cw, cw, 10)
c.setFont('AlegSCb', 14); c.setFillColorRGB(*RED); c.drawString(M, 236, 'What went wrong')
sheet = '/tmp/claude-0/-home-user-earldiver/b41c1f7e-0b97-5070-b71a-d1c24bdba339/images/15.webp'
if os.path.exists(sheet): img(sheet, M, 60, 430, 150)
para('All the walls in one picture. Each wall comes out about 450 pixels wide instead of 1,536, too blurred for the game, and the scenes get shuffled. It happens when an overview of several walls is attached. One wall per new chat; attach only that wall’s folder.', M + 460, 200, PW - 2 * M - 460, 11)
# 3: the steps
c.showPage()
page('How to make each remaining wall')
y = para('1.  Start a new chat for each wall (one wall’s look must not leak into the next).\n'
         '2.  Open the wall’s folder. Attach, in this order: mockup.png, style_reference.png, then the ref pictures.\n'
         '3.  Paste the words from prompt.txt.\n'
         '4.  Check the result against the mock-up: the same figures in the same places, one wall filling the picture, the text columns empty.\n'
         '5.  If it drifts, reply: “Keep the layout of the first image exactly and paint it like the second image; one wall only.”\n'
         '6.  Save it as the folder’s name (03_corridor_fields.png ...) and send it back.\n\n'
         'Sizes: walls 03 to 06 landscape, 1536 x 1024. Walls 07 and 08 portrait, 1024 x 1536.\n'
         'The game adds the hieroglyphs, the ageing (flaking, mould spots, damp, cracks) and its own light, the same on every wall.',
         M, PH - M - 60, PW - 2 * M, 13, lead=24)
c.showPage()
# 4+: each remaining wall
for n in TODO:
    d = f'{PACK}/{n}'; page(f'{n[:2]}  {TITLE[n]}', 'Attach: mockup.png, style_reference.png, then the references below.')
    portrait = n[:2] in ('07', '08'); mw = 230 if portrait else 430
    _, mh = img(f'{d}/mockup.png', M, PH - M - 50 - (mw * 1.5 if portrait else mw * 2 / 3), mw)
    refs = sorted(f for f in os.listdir(d) if f.startswith('ref_'))
    rx = M; ry = 40
    c.setFont('AlegSCb', 11); c.setFillColorRGB(*INK); c.drawString(M, ry + 128, 'References in the folder')
    for r in refs: w, _ = img(f'{d}/{r}', rx, ry, 160, 118); rx += w + 12
    t = open(f'{d}/prompt.txt').read().split('Paste this:\n\n', 1)[1]
    para(t, M + mw + 24, PH - M - 66, PW - 2 * M - mw - 24, 10.4, lead=13.6)
    c.showPage()
c.save(); print('mural_guide.pdf')
