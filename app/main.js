// DEAL RADAR entry point: hash routes, toolbar wiring, stats line.
//   #/            the board, with search + filters + sort
//   #/deal/<id>   one deal, with its verdict and store comparison
//   #/compare     the same product at several stores, best price first
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals } from './data.js';
import { renderBoard } from './app.js';
import { renderDeal, renderMissing } from './deal.js';
import { renderCompare } from './compare.js';

const app = document.getElementById('app');
const stats = document.getElementById('stats');
const footNote = document.getElementById('foot-note');
const searchInput = document.getElementById('q');
const catChips = document.getElementById('cat-chips');
const storeFilter = document.getElementById('store-filter');
const discFilter = document.getElementById('disc-filter');
const sortSelect = document.getElementById('sort');

// One live filter state, shared by the board. The compare and detail pages
// leave the toolbar alone and render from the same deals.
export const state = { q: '', category: 'All', store: 'All', minDisc: 0, sort: 'best' };

function verdictCounts() {
  const counts = { NEW_LOW: 0, STRONG: 0, ROUTINE: 0, INFLATED: 0 };
  for (const d of deals) counts[d.verdict] = (counts[d.verdict] || 0) + 1;
  return counts;
}

function renderStats() {
  const stores = new Set(deals.map((d) => d.store)).size;
  const c = verdictCounts();
  stats.innerHTML =
    `<b>${deals.length} deals</b> · ${stores} stores · ` +
    `<span class="v-newlow">${c.NEW_LOW} new lows</span> · ` +
    `<span class="v-strong">${c.STRONG} strong</span> · ` +
    `${c.ROUTINE} routine · ${c.INFLATED} inflated`;
  const latest = deals.reduce((a, b) => (a.checked > b.checked ? a : b)).checked;
  const day = new Date(latest).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' });
  footNote.textContent = `All prices last checked ${day} UTC. Checked live at each store or in a deals source that names the store.`;
}

function renderChips() {
  const cats = ['All', ...new Set(deals.map((d) => d.category))];
  catChips.innerHTML = cats
    .map(
      (c) =>
        `<button type="button" class="chip" data-cat="${c}" aria-pressed="${state.category === c}">${c}</button>`,
    )
    .join('');
  catChips.querySelectorAll('.chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.category = btn.dataset.cat;
      renderChips();
      render();
    });
  });
}

function renderStoreOptions() {
  const stores = ['All', ...new Set(deals.map((d) => d.store))].sort();
  storeFilter.innerHTML = stores.map((s) => `<option value="${s}">${s === 'All' ? 'All stores' : s}</option>`).join('');
}

function render() {
  window.__shotReady = false;
  const dealMatch = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (dealMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    document.title = `${found ? found.title : 'Not found'} | DEAL RADAR`;
    app.innerHTML = found ? renderDeal(found, deals) : renderMissing();
  } else if (location.hash.startsWith('#/compare')) {
    document.title = 'Compare the same product across stores | DEAL RADAR';
    app.innerHTML = renderCompare(deals);
  } else {
    document.title = 'DEAL RADAR — Black Friday & Cyber Monday Deal Finder';
    app.innerHTML = renderBoard(deals, state);
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

searchInput.addEventListener('input', () => {
  state.q = searchInput.value;
  if (!location.hash.startsWith('#/deal') && !location.hash.startsWith('#/compare')) render();
});
storeFilter.addEventListener('change', () => {
  state.store = storeFilter.value;
  render();
});
discFilter.addEventListener('change', () => {
  state.minDisc = Number(discFilter.value);
  render();
});
sortSelect.addEventListener('change', () => {
  state.sort = sortSelect.value;
  render();
});

renderStats();
renderChips();
renderStoreOptions();
window.addEventListener('hashchange', render);
render();
