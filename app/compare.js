// Same-product comparison: deals that share a `group` (one product sold at
// several stores) are shown side by side, lowest price first.

import { percentOff, usd, escape, dealLinkShort } from './app.js';

const VERDICT_LABEL = { NEW_LOW: 'NEW LOW', STRONG: 'STRONG', ROUTINE: 'ROUTINE', INFLATED: 'INFLATED' };

// Two deals are the same product when they share a group id, or when their
// titles match after lower-casing and stripping store-only words.
function normTitle(t) {
  return t
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, '')
    .replace(/\b(black friday|deal|bundle|pack|gb|tb)\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function sameProduct(d, deals) {
  if (d.group) return deals.filter((o) => o.group && o.group === d.group);
  const n = normTitle(d.title);
  return deals.filter((o) => normTitle(o.title) === n);
}

export function productGroups(deals) {
  const byKey = new Map();
  for (const d of deals) {
    const key = d.group || `t:${normTitle(d.title)}`;
    if (!byKey.has(key)) byKey.set(key, []);
    byKey.get(key).push(d);
  }
  return [...byKey.values()]
    .filter((g) => g.length > 1)
    .map((g) => [...g].sort((a, b) => a.price - b.price))
    .sort((a, b) => b.length - a.length || a[0].price - b[0].price);
}

export function renderCompare(deals) {
  const groups = productGroups(deals);
  if (groups.length === 0) {
    return `<div class="board-head"><h1>Compare across stores</h1></div><p class="empty">No product was found at more than one store yet.</p>`;
  }
  const blocks = groups
    .map((g) => {
      const best = g[0];
      const saving = g.length > 1 ? g[g.length - 1].price - best.price : 0;
      const rows = g
        .map(
          (d, i) =>
            `<tr class="${i === 0 ? 'best' : ''}"><td>${escape(d.store)}</td><td>${usd(d.price)}</td><td><s>${usd(d.was)}</s></td><td>−${percentOff(d)}%</td><td>${VERDICT_LABEL[d.verdict]}${i === 0 ? '<span class="best-tag">BEST PRICE</span>' : ''}</td><td><a href="#/deal/${encodeURIComponent(d.id)}">Details</a> · <a href="${escape(d.url)}" target="_blank" rel="noopener">${escape(dealLinkShort(d))}</a></td></tr>`,
        )
        .join('');
      return `<section class="compare-group">
  <h2>${escape(best.title)}</h2>
  <p class="group-sub">${g.length} stores · best price saves ${usd(saving)} vs the priciest store</p>
  <table class="compare-table">
  <thead><tr><th>Store</th><th>Price</th><th>Usual</th><th>Off</th><th>Verdict</th><th></th></tr></thead>
  <tbody>${rows}</tbody>
  </table>
</section>`;
    })
    .join('');
  return `<div class="board-head"><h1>Compare the same product across stores</h1><p>${groups.length} products found at 2+ stores</p></div>
<p class="section-note">The lowest price at a named store wins. Every price below was checked live — open any deal to see when and where.</p>
${blocks}`;
}
