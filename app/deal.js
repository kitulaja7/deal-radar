// One deal's page: every field, its verdict with evidence, and the same
// product at other stores when we have it.

import { percentOff, usd, escape, checkDay, verdictClass, dealLink, dealLinkShort } from './app.js';
import { sameProduct } from './compare.js';

const VERDICT_LABEL = { NEW_LOW: 'NEW LOW', STRONG: 'STRONG', ROUTINE: 'ROUTINE', INFLATED: 'INFLATED' };
const VERDICT_TITLE = {
  NEW_LOW: 'New low — the lowest price we have seen for this product',
  STRONG: 'Strong price — a big, real cut below the usual price',
  ROUTINE: 'Routine sale — a small cut, or a price that comes around often',
  INFLATED: 'Inflated “was” price — the usual price looks marked up, so the cut is smaller than it seems',
};

export function renderDeal(d, deals) {
  const others = sameProduct(d, deals).filter((o) => o.id !== d.id);
  const rows = others
    .map(
      (o) =>
        `<tr class="${o.price < d.price ? 'best' : ''}"><td>${escape(o.store)}</td><td>${usd(o.price)}</td><td><s>${usd(o.was)}</s></td><td>−${percentOff(o)}%</td><td>${VERDICT_LABEL[o.verdict]}${o.price < d.price ? '<span class="best-tag">BEST PRICE</span>' : ''}</td><td><a href="${escape(o.url)}" target="_blank" rel="noopener">${escape(dealLinkShort(o))}</a></td></tr>`,
    )
    .join('');
  const compareBlock =
    others.length === 0
      ? ''
      : `<h2 class="section-title">Same product at other stores</h2>
<p class="section-note">We checked this product at ${others.length + 1} stores. The lowest price wins.</p>
<table class="compare-table">
<thead><tr><th>Store</th><th>Price</th><th>Usual</th><th>Off</th><th>Verdict</th><th></th></tr></thead>
<tbody>
<tr class="${others.some((o) => o.price < d.price) ? '' : 'best'}"><td>${escape(d.store)}</td><td>${usd(d.price)}</td><td><s>${usd(d.was)}</s></td><td>−${percentOff(d)}%</td><td>${VERDICT_LABEL[d.verdict]}${others.some((o) => o.price < d.price) ? '' : '<span class="best-tag">BEST PRICE</span>'}</td><td><a href="${escape(d.url)}" target="_blank" rel="noopener">${escape(dealLinkShort(d))}</a></td></tr>
${rows}
</tbody>
</table>`;
  return `<p><a class="back-link" href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="card-top">
    <span class="store-badge">${escape(d.store)}</span>
    <span class="cat-badge">${escape(d.category)}</span>
    <span class="verdict ${verdictClass(d.verdict)}">${VERDICT_LABEL[d.verdict]}</span>
  </div>
  <h1>${escape(d.title)}</h1>
  <p class="sub">${escape(d.category)} · sold by ${escape(d.store)}</p>
  <p class="price-line"><span class="price-now">${usd(d.price)}</span> <span class="price-was">usually <s>${usd(d.was)}</s></span> <span class="pct">−${percentOff(d)}%</span></p>
  <div class="verdict-box ${verdictClass(d.verdict)}">
    <h2>${VERDICT_TITLE[d.verdict]}</h2>
    <p>${escape(d.verdict_evidence)}</p>
  </div>
  <dl class="facts">
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Sale price</dt><dd>${usd(d.price)}</dd>
    <dt>Usual price</dt><dd>${usd(d.was)} (${percentOff(d)}% off)</dd>
    <dt>Price checked</dt><dd>${checkDay(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p class="actions"><a class="btn" href="${escape(d.url)}" target="_blank" rel="noopener">${escape(dealLink(d))}</a> <a class="details-link" href="#/compare">Compare across stores →</a></p>
  ${compareBlock}
</article>`;
}

export function renderMissing() {
  return `<h1>Not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
