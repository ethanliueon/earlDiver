// (10.10.0, owner: "we need a money symbol like the vfo gold coin we can make our money gold coins too instead of $")
// Money is coins, and its mark is the coin itself (assets/ui/coin/money.png, tools/bake_money.py): wherever a sum is
// written on the page, the "$" before its figure is the small coin. Every sum in the game is written by
// economy.js money(), which still gives "$5,000" (so nothing that builds, measures or compares those strings changed);
// this watches the page and, in any words that are put there, takes the "$" from before a figure and stands the coin after it.
// One place, so a new screen needs nothing. Words drawn on a canvas (the HUD's sum, a price tag in the tank room,
// Margaret's slate) leave the "$" out in their own code; the HUD has the coins painted beside its sum.
// (10.17.4, owner: "Coin after number", as Vampire's Fall sets it) the coin stands after the figure it counts: "5,000" and then the coin.
const RE = /\$(?=\d)/,
  FIG = /\$(\d+(?:,\d{3})*(?:\.\d+)?[KMBkmb]?)/g;
const SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1 };
function fix(node) {
  const t = node.nodeValue;
  if (!t || t.indexOf('$') < 0 || !RE.test(t)) return;
  const p = node.parentNode;
  if (!p || SKIP[p.nodeName] || (p.closest && p.closest('.no-coin'))) return;
  const frag = document.createDocumentFragment();
  let at = 0,
    m;
  FIG.lastIndex = 0;
  while ((m = FIG.exec(t))) {
    const head = t.slice(at, m.index) + m[1];
    frag.appendChild(document.createTextNode(head));
    const c = document.createElement('i');
    c.className = 'cn';
    c.setAttribute('aria-label', 'coins');
    frag.appendChild(c);
    at = m.index + m[0].length;
  }
  if (at < t.length) frag.appendChild(document.createTextNode(t.slice(at)));
  p.replaceChild(frag, node);
}
function sweep(root) {
  if (root.nodeType === 3) {
    fix(root);
    return;
  }
  if (root.nodeType !== 1 || SKIP[root.nodeName]) return;
  const w = document.createTreeWalker(root, 4 /* text */),
    L = [];
  while (w.nextNode()) L.push(w.currentNode);
  for (const n of L) fix(n);
}
export function coinMarks() {
  if (typeof document === 'undefined' || typeof MutationObserver === 'undefined' || coinMarks.on) return;
  coinMarks.on = true;
  sweep(document.body);
  new MutationObserver((muts) => {
    for (const m of muts) {
      if (m.type === 'characterData') fix(m.target);
      else for (const n of m.addedNodes) sweep(n);
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
}
