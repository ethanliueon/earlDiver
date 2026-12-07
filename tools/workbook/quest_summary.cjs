// (9.13.4) The owner's dialogue and quest summary as a PDF: the story Origins step by step (who gives it, where, what to
// do, what it pays, the set piece it plays, the choices that matter), then every line of docs/DIALOGUE_DRAFT.md.
// Usage: node tools/workbook/quest_summary.cjs docs/v9_record/QUEST_SUMMARY.pdf   (serve the game at localhost:8765)
const { chromium } = require('playwright'); const fs = require('fs');
const OUT = process.argv[2] || 'docs/v9_record/QUEST_SUMMARY.pdf';
const md = fs.readFileSync('docs/DIALOGUE_DRAFT.md', 'utf8');
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const mdHtml = md.split('\n').map((l) => { if (l.startsWith('# ')) return ''; if (l.startsWith('## ')) return `<h3>${esc(l.slice(3))}</h3>`; if (!l.trim()) return '';
  let h = esc(l).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>'); if (l.startsWith('- ')) return `<p class="rep">${h.slice(2)}</p>`; return `<p>${h}</p>`; }).join('\n');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext()).newPage();
  await p.goto('http://localhost:8765/?noshell'); await p.waitForFunction(() => window.__earl && window.__earl.ui, null, { timeout: 90000 });
  const steps = await p.evaluate(async () => { const S = await import('/js/story.js'); const nm = (k) => (S.PEOPLE[k] || {}).name || k || '';
    return S.STORY.map((st, i) => { const lines = (v) => { try { const a = typeof v === 'function' ? v({ taken: {} }) : v; return Array.isArray(a) ? a : []; } catch (e) { return []; } };
      const all = [...lines(st.intro), ...lines(st.outro)]; const ch = all.filter((x) => Array.isArray(x) && (x[0] === 'y!' || x[0] === 'y?')).map((x) => x.slice(1).filter((y) => typeof y === 'string').join(' / '));
      const back = typeof st.back === 'function' ? 'depends on your choices' : nm(st.back);
      const tx = (v) => { try { return typeof v === 'function' ? v({ taken: {} }) : v || ''; } catch (e) { return ''; } };
      return { n: i + 1, id: st.id, text: tx(st.text), help: tx(st.help), giver: nm(st.giver), back, pay: st.pay || st.owed || 0, event: st.event || '', choices: ch.slice(0, 3), lines: all.length }; }); });
  const rows = steps.map((s) => `<tr><td>${s.n}</td><td><b>${s.text}</b><br><small>${s.help}</small>${s.choices.length ? `<br><small class="ch">Choice: ${s.choices.join('; ')}</small>` : ''}</td><td>${s.giver || ''}</td><td>${s.back || ''}</td><td>${s.pay > 0 ? '$' + s.pay.toLocaleString('en-US') : s.pay < 0 ? 'pay $' + (-s.pay).toLocaleString('en-US') : ''}</td><td>${s.event}</td><td>${s.lines}</td></tr>`).join('');
  const html = `<!doctype html><meta charset="utf-8"><style>@font-face{font-family:A;src:url(http://localhost:8765/assets/fonts/alegreya-sc-latin-500-normal.woff2)}
    body{font:11px/1.45 Georgia,serif;color:#1d1a16;margin:0}h1{font:700 26px A,serif;margin:0 0 4px}h2{font:700 18px A,serif;margin:18px 0 6px;break-after:avoid}h3{font:700 13px A,serif;margin:14px 0 4px;break-after:avoid;color:#3a2a14}
    table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #d8d0c0;padding:4px 5px;vertical-align:top;text-align:left}th{font:700 11px A,serif;background:#efe8d8}small{color:#5d5648}.ch{color:#7a1d1d}
    p{margin:2px 0}p.rep{margin-left:14px;color:#2b4c6b}.lead{font-size:12px;color:#3d372e}</style>
    <h1>Origins: the quests and the dialogue</h1><p class="lead">Version 9.13.4, ${steps.length} steps in order. For each: what the Log asks, who it is from (the giver) and who it goes back to, what it pays, the set piece it plays (if any), the choices in it that are remembered (in red), and how many lines it has. Then every line of the story, as in the game, with each branch (docs/DIALOGUE_DRAFT.md).</p>
    <h2>1. The steps</h2><table><tr><th>#</th><th>Step</th><th>From</th><th>Back to</th><th>Pays</th><th>Set piece</th><th>Lines</th></tr>${rows}</table>
    <h2 style="break-before:page">2. Every line</h2>${mdHtml}`;
  await p.setContent(html, { waitUntil: 'load' }); await p.waitForTimeout(800);
  await p.pdf({ path: OUT, format: 'A4', printBackground: true, margin: { top: '14mm', bottom: '14mm', left: '14mm', right: '14mm' } });
  console.log('wrote', OUT, steps.length, 'steps'); await b.close();
})();
