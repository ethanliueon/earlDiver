// (10.10.0, owner: "we need a money symbol like the vfo gold coin we can make our money gold coins too instead of $")
// Money is coins, and its mark is the coin itself (assets/ui/coin/money.png, tools/bake_money.py): wherever a sum is
// written on the page, the "$" before its figure is the small coin. Every sum in the game is written by
// economy.js money(), which still gives "$5,000" (so nothing that builds, measures or compares those strings changed);
// this watches the page and, in any words that are put there, stands the coin where a "$" comes before a figure.
// One place, so a new screen needs nothing. Words drawn on a canvas (the HUD's sum, a price tag in the tank room,
// Margaret's slate) leave the "$" out in their own code; the HUD has the coins painted beside its sum.
const RE = /\$(?=\d)/;
const SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1 };
function fix(node) {
  const t = node.nodeValue; if (!t || t.indexOf('$') < 0 || !RE.test(t)) return; const p = node.parentNode; if (!p || SKIP[p.nodeName] || (p.closest && p.closest('.no-coin'))) return;
  const parts = t.split(/\$(?=\d)/), frag = document.createDocumentFragment();
  parts.forEach((s, i) => { if (i) { const c = document.createElement('i'); c.className = 'cn'; c.setAttribute('aria-label', 'coins'); frag.appendChild(c); } if (s) frag.appendChild(document.createTextNode(s)); });
  p.replaceChild(frag, node);
}
function sweep(root) { if (root.nodeType === 3) { fix(root); return; } if (root.nodeType !== 1 || SKIP[root.nodeName]) return; const w = document.createTreeWalker(root, 4 /* text */), L = []; while (w.nextNode()) L.push(w.currentNode); for (const n of L) fix(n); }
export function coinMarks() {
  if (typeof document === 'undefined' || typeof MutationObserver === 'undefined' || coinMarks.on) return; coinMarks.on = true;
  sweep(document.body);
  new MutationObserver((muts) => { for (const m of muts) { if (m.type === 'characterData') fix(m.target); else for (const n of m.addedNodes) sweep(n); } }).observe(document.body, { childList: true, subtree: true, characterData: true });
}
