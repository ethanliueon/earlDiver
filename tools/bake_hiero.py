# (9.12.1) The hieroglyphs the game uses, cut out of Noto Sans Egyptian Hieroglyphs (SIL Open Font License,
# tools/fonts_src) into assets/fonts/hiero.woff2, and their names written to js/hiero.js. Signs are chosen by their
# standard (Gardiner) codes, so each means what it says: the sail is "breath", the scarab "come into being".
# Run after adding a sign: python3 tools/bake_hiero.py
import unicodedata, json
from fontTools import subset
SIGNS = {  # name used in the code: Gardiner code (meaning)
  'sail': 'P005', 'legs': 'D054', 'sun': 'N005', 'ear': 'F021', 'ankh': 'S034', 'hotep': 'R004', 'djed': 'R011', 'wedjat': 'D010',
  'fish': 'K001', 'sa': 'V017', 'shen': 'V009', 'water': 'N035', 'nun': 'N035A', 'mouth': 'D021', 'eye': 'D004', 'owl': 'G017',
  'chick': 'G043', 'vulture': 'G001', 'reed': 'M017', 'arm': 'D036', 'viper': 'I009', 'bread': 'X001', 'basket': 'V031',
  'house': 'O001', 'hand': 'D046', 'cobra': 'I010', 'placenta': 'Aa001', 'cloth': 'S029', 'pool': 'N037', 'seat': 'Q003',
  'foot': 'D058', 'flax': 'V028', 'scroll': 'Y001', 'man': 'A001', 'god': 'A040', 'mummy': 'A053', 'serpent': 'I014',
  'crocodile': 'I003', 'scarab': 'L001', 'star': 'N014', 'night': 'N002', 'boat': 'P001', 'heart': 'F034', 'cartouche': 'V010',
  'nn': 'D035', 'sedge': 'M023', 'village': 'O049', 'road': 'N031', 'akh': 'G025', 'ka': 'D028', 'ba': 'G053', 'column': 'O029',
  'sky': 'N001', 'nfr': 'F035', 'sickle': 'U001', 'duck': 'G039', 'face': 'D002', 'throwstick': 'T014', 'rope': 'V001',
  'pot': 'W024', 'side': 'Aa015', 'hare': 'E034', 'legswater': 'N040', 'mast': 'P006', 'brazier': 'Q007' }
cps = {k: ord(unicodedata.lookup('EGYPTIAN HIEROGLYPH ' + v)) for k, v in SIGNS.items()}
opt = subset.Options(); opt.flavor = 'woff2'; opt.layout_features = ['*']
f = subset.load_font('tools/fonts_src/noto-egyptian-hieroglyphs.woff2', opt)
s = subset.Subsetter(opt); s.populate(unicodes=list(cps.values())); s.subset(f)
subset.save_font(f, 'assets/fonts/hiero.woff2', opt)
with open('js/hiero.js', 'w') as o:
    o.write('// (9.12.1) The hieroglyphs the game uses (made by tools/bake_hiero.py; the font is assets/fonts/hiero.woff2, family\n')
    o.write("// 'Hiero'). Each is named for what the sign means; HG.ankh is life, HG.scarab is 'come into being'.\n")
    o.write('export const HG = ' + json.dumps({k: chr(v) for k, v in cps.items()}, ensure_ascii=True) + ';\n')
    o.write("export const glyphs = (...names) => names.map((n) => HG[n] || '').join('');\n")
print(len(cps), 'signs')
