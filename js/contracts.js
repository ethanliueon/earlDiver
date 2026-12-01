// The radio: buyers calling the boat with jobs. Each dive the radio has a few contracts, chosen to
// fit what Earl's gear can actually do. They pay well over the market and fill themselves when he
// sells at the boat with the right thing aboard. A filled contract is replaced by a new one.
import { isDead } from './specimens.js';

// (2.4.3: the Better radio is no longer sold. Everyone has four contracts; a save that bought it keeps five.)
// New contracts on the radio: free, once every three hours of real time. The ones he accepted stay.
export const REFRESH_MS = 3 * 60 * 60 * 1000;
export const refreshIn = (P, now = Date.now()) => Math.max(0, (P.refreshAt || 0) + REFRESH_MS - now);



// is a contract's goods aboard right now? (for the radio list)
export function ready(g, c, lists) {
  if (c.kind === 'live') return lists.some((L) => L.some((s) => s.id === c.id && (s.cond >= 0.5 || (c.anyState && isDead(s)))));
  if (c.kind === 'tag') return g.tags.some((t) => t.key === 'tag' + c.id || t.key.startsWith('tag' + c.id + ':'));
  if (c.kind === 'photo') return g.photos.some((p) => p.id === c.id);
  return (g.inv[c.item] || 0) >= c.n;
}
