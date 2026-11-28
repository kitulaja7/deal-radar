// The board: filter, search and sort the deals, then render them as cards.
// Sorting "best first" scores a deal by its verdict first, then its discount.

export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
// Whole dollars print without cents ($99); cents print with two decimals ($55.80).
export const usd = (n) =>
  `$${n.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;

// A deal link is a store link only when its host is the store's own domain.
// Otherwise it points at the deals page where the price was verified, and the
// button must say so — never pretend a roundup link is a store product page.
const STORE_DOMAINS = {
  Amazon: 'amazon.com',
  Walmart: 'walmart.com',
  'Best Buy': 'bestbuy.com',
  Target: 'target.com',
  Costco: 'costco.com',
  "Kohl's": 'kohls.com',
  'Home Depot': 'homedepot.com',
  'Google Store': 'store.google.com',
  Bose: 'bose.com',
  'Brooks Running': 'brooksrunning.com',
  Dell: 'dell.com',
  "Dick's Sporting Goods": 'dickssportinggoods.com',
  "Macy's": 'macys.com',
  Nordstrom: 'nordstrom.com',
  Ring: 'ring.com',
  Roku: 'roku.com',
  Sonos: 'sonos.com',
  TCL: 'tcl.com',
  XGIMI: 'xgimi.com',
};
export const isStoreUrl = (d) => {
  const domain = STORE_DOMAINS[d.store];
  if (!domain) return false;
  try {
    return new URL(d.url).hostname.endsWith(domain);
  } catch {
    return false;
  }
};
export const dealLink = (d) => (isStoreUrl(d) ? `Shop at ${d.store} ↗` : 'See the deal ↗');
export const dealLinkShort = (d) => (isStoreUrl(d) ? 'Shop ↗' : 'Deal ↗');
export const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const checkDay = (iso) =>
  new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'UTC' }) + ' UTC';

const VERDICT_RANK = { NEW_LOW: 4, STRONG: 3, ROUTINE: 2, INFLATED: 1 };
const VERDICT_LABEL = { NEW_LOW: 'NEW LOW', STRONG: 'STRONG', ROUTINE: 'ROUTINE', INFLATED: 'INFLATED' };
export const verdictClass = (v) => v.toLowerCase().replace('_', '-');
export const score = (d) => VERDICT_RANK[d.verdict] * 100 + percentOff(d);

export function filterDeals(deals, state) {
  const q = state.q.trim().toLowerCase();
  let shown = deals.filter((d) => {
    if (state.category !== 'All' && d.category !== state.category) return false;
    if (state.store !== 'All' && d.store !== state.store) return false;
    if (percentOff(d) < state.minDisc) return false;
    if (q !== '' && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    return true;
  });
  if (state.sort === 'discount') shown.sort((a, b) => percentOff(b) - percentOff(a) || score(b) - score(a));
  else if (state.sort === 'price') shown.sort((a, b) => a.price - b.price || score(b) - score(a));
  else if (state.sort === 'checked') shown.sort((a, b) => (a.checked < b.checked ? 1 : -1));
  else shown.sort((a, b) => score(b) - score(a) || percentOff(b) - percentOff(a));
  return shown;
}

export function card(d) {
  return `<li class="card">
  <div class="card-top">
    <span class="store-badge">${escape(d.store)}</span>
    <span class="cat-badge">${escape(d.category)}</span>
    <span class="verdict ${verdictClass(d.verdict)}">${VERDICT_LABEL[d.verdict]}</span>
  </div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="price-line"><span class="price-now">${usd(d.price)}</span> <span class="price-was"><s>${usd(d.was)}</s></span> <span class="pct">−${percentOff(d)}%</span></p>
  <p class="evidence">${escape(d.verdict_evidence)}</p>
  <p class="meta">Checked ${checkDay(d.checked)} · ${escape(d.source)}</p>
  <p class="actions"><a class="btn" href="${escape(d.url)}" target="_blank" rel="noopener">${escape(dealLink(d))}</a> <a class="details-link" href="#/deal/${encodeURIComponent(d.id)}">Details →</a></p>
</li>`;
}

export function renderBoard(deals, state) {
  const shown = filterDeals(deals, state);
  const counts = { NEW_LOW: 0, STRONG: 0, ROUTINE: 0, INFLATED: 0 };
  for (const d of deals) counts[d.verdict] = (counts[d.verdict] || 0) + 1;
  const strip =
    `<div class="verdict-strip">` +
    `<span>★ ${counts.NEW_LOW} new lows</span>` +
    `<span>● ${counts.STRONG} strong prices</span>` +
    `<span>○ ${counts.ROUTINE} routine sales</span>` +
    `<span>△ ${counts.INFLATED} inflated “was” prices</span>` +
    `<span><a href="#/compare">Compare the same product across stores →</a></span>` +
    `</div>`;
  if (shown.length === 0) {
    return `<div class="board-head"><h1>Black Friday deals</h1><p>Showing 0 of ${deals.length} deals</p></div>${strip}<p class="empty">No deal matches these filters. Clear the search or pick another category.</p>`;
  }
  return `<div class="board-head"><h1>Black Friday deals</h1><p>Showing ${shown.length} of ${deals.length} deals · best first</p></div>${strip}<ul class="grid">${shown.map(card).join('')}</ul>`;
}
