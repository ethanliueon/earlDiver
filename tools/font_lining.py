# (9.0.0, owner: old-style figures, "why is a 2 half the size of an 8", put him off IM Fell) Alegreya SC's figures are
# old-style by default and a canvas cannot ask for lining ones, so the font files themselves are changed: every digit's
# character points at the font's own lining figure (zero.lf ... nine.lf). Run once after replacing a font file.
# Usage: python3 tools/font_lining.py assets/fonts/alegreya-sc-*.woff2
import sys
from fontTools.ttLib import TTFont
names = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']
for path in sys.argv[1:]:
    f = TTFont(path); order = set(f.getGlyphOrder()); n = 0
    for t in f['cmap'].tables:
        if not t.isUnicode(): continue
        for i, nm in enumerate(names):
            if ord(str(i)) in t.cmap and nm + '.lf' in order: t.cmap[ord(str(i))] = nm + '.lf'; n += 1
    f.flavor = 'woff2'; f.save(path); print(path, n, 'digits remapped')
