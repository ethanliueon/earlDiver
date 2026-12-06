// renders each sign white on black, one cell each, for carving
const { chromium } = require('playwright'); const fs = require('fs');
const F = '/tmp/claude-0/s/157212782715/scratchpad/fonts';
const SETS = {
  greek: { svg: true },
  lineara: { font: 'LA', cps: [0x10603,0x1060b,0x10610,0x10613,0x10619,0x1061b,0x10625,0x10628,0x1063f,0x10643,0x10648,0x10650] },
  egypt: { font: 'EG', cps: [0x13216,0x13080,0x132F9,0x1319C,0x13171,0x13209,0x1321B,0x131F3,0x13254,0x1340D,0x13283,0x1318E] },
  runic: { font: 'RU', cps: [0x16A0,0x16A2,0x16A6,0x16A8,0x16B1,0x16B7,0x16BA,0x16C7,0x16C9,0x16CF,0x16D7,0x16DF] },
};
// (archaic Greek, 7th-6th century BC letter forms, drawn as cut strokes on a 100 box: tilted alpha with sloping bar,
// closed heta, hooked gamma, digamma, koppa, san, four-bar sigma, crossed theta, barred xi, long-legged mu, phi, archaic epsilon)
const G = [
  'M18 88 L50 12 L82 88 M28 54 L74 70', 'M22 12 L22 88 M78 12 L78 88 M22 12 L78 12 M22 50 L78 50 M22 88 L78 88', 'M30 90 L30 14 L72 34',
  'M30 90 L30 12 L76 12 M30 46 L66 46', 'M50 54 m-26 0 a26 26 0 1 0 52 0 a26 26 0 1 0 -52 0 M50 80 L50 96', 'M16 90 L16 12 L50 54 L84 12 L84 90',
  'M76 12 L26 30 L74 50 L24 70 L76 90', 'M50 50 m-32 0 a32 32 0 1 0 64 0 a32 32 0 1 0 -64 0 M26 50 L74 50 M50 26 L50 74', 'M20 14 L80 14 M30 50 L70 50 M20 86 L80 86 M50 14 L50 86',
  'M14 90 L22 12 L42 66 L62 12 L74 72 L88 90', 'M50 50 m-24 0 a24 30 0 1 0 48 0 a24 30 0 1 0 -48 0 M50 8 L50 92', 'M70 12 L30 22 L30 88 L72 80 M30 52 L64 50'];
const css = '@font-face{font-family:LA;src:url(file://'+F+'/fontsource-noto-sans-linear-a-5.3.0/files/noto-sans-linear-a-linear-a-400-normal.woff2)}@font-face{font-family:EG;src:url(file://'+F+'/fontsource-noto-sans-egyptian-hieroglyphs-5.3.0/files/noto-sans-egyptian-hieroglyphs-egyptian-hieroglyphs-400-normal.woff2)}@font-face{font-family:RU;src:url(file://'+F+'/fontsource-noto-sans-runic-5.3.0/files/noto-sans-runic-runic-400-normal.woff2)}body{margin:0;background:#000}.c{width:200px;height:200px;display:flex;align-items:center;justify-content:center;color:#fff;font-size:150px;line-height:1;float:left}';
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 2400, height: 400 } });
  for (const [k, S] of Object.entries(SETS)) { fs.mkdirSync('m/' + k, { recursive: true });
    const cells = S.svg ? G.map((d) => '<div class="c"><svg width="170" height="170" viewBox="0 0 100 100"><path d="' + d + '" fill="none" stroke="#fff" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round"/></svg></div>')
      : S.cps.map((c) => '<div class="c" style="font-family:' + S.font + (S.font === 'EG' ? ';font-size:105px' : '') + '">' + String.fromCodePoint(c) + '</div>');
    fs.writeFileSync(F + '/_m.html', '<html><head><style>' + css + '</style></head><body>' + cells.join('') + '</body></html>'); await p.goto('file://' + F + '/_m.html'); await p.evaluate(async () => { await document.fonts.ready; }); await p.waitForTimeout(1500);
    const els = await p.$$('.c'); for (let i = 0; i < els.length; i++) await els[i].screenshot({ path: 'm/' + k + '/' + String(i).padStart(2, '0') + '.png' }); }
  await b.close(); })();
