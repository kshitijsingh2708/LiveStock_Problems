import { getState, patch } from '../store.js';
import { esc, emoji, toast } from '../ui.js';
import { todayKey, dailyMilk, latestWeight, dryMatterNeed, concentrateNeed, fodderDaysLeft } from '../logic.js';

const FEEDS = [
  { key: 'green', label: 'Green fodder' },
  { key: 'dry', label: 'Dry fodder (straw, hay)' },
  { key: 'concentrate', label: 'Concentrate (feed mix)' },
];

export function render(el) {
  const s = getState();
  const today = todayKey();
  const rows = s.animals.map((a) => {
    const kg = latestWeight(s.weights, a.id);
    const litres = dailyMilk(s.milk, a.id, today, 7);
    return { a, kg, litres, dm: kg ? dryMatterNeed(kg) : null, conc: concentrateNeed(litres) };
  });
  const totalDM = rows.reduce((total, r) => total + (r.dm || 0), 0);
  const totalConc = rows.reduce((total, r) => total + r.conc, 0);

  el.innerHTML = `
    <h1>🌾 Feeding</h1>

    <section class="card">
      <h2>What each animal needs</h2>
      <p class="muted">A rough guide only: about 2.5% of body weight as dry feed, and 0.4 kg of concentrate per litre of milk. Confirm with your vet.</p>
      ${rows.length ? `
        <div class="scroll">
          <table>
            <tr><th>Animal</th><th>Weight</th><th>Milk per day</th><th>Dry feed kg/day</th><th>Concentrate kg/day</th></tr>
            ${rows.map((r) => `
              <tr>
                <td>${emoji(r.a.species)} ${esc(r.a.name)}</td>
                <td>${r.kg ? r.kg + ' kg' : 'log a weight'}</td>
                <td>${r.litres} L</td>
                <td>${r.dm ?? '—'}</td>
                <td>${r.conc}</td>
              </tr>`).join('')}
            <tr class="total"><td>Herd total</td><td></td><td></td><td>${totalDM.toFixed(1)}</td><td>${totalConc.toFixed(1)}</td></tr>
          </table>
        </div>` : '<p class="empty">Add animals to see their feed needs.</p>'}
    </section>

    <section class="card form">
      <h2>Fodder stock and daily use</h2>
      <form id="stock-form">
        ${FEEDS.map((f) => `
          <fieldset>
            <legend>${f.label}</legend>
            <div class="row">
              <label>Stock in store (kg)<input type="number" min="0" step="1" name="stock_${f.key}" value="${s.feed[f.key] || 0}"></label>
              <label>Used per day (kg)<input type="number" min="0" step="0.5" name="daily_${f.key}" value="${s.dailyFeedKg[f.key] || 0}"></label>
            </div>
          </fieldset>`).join('')}
        <button class="primary big">Update stock</button>
      </form>
    </section>

    <section class="card">
      <h2>How long will it last?</h2>
      <ul class="list">
        ${FEEDS.map((f) => {
          const days = fodderDaysLeft(s.feed[f.key] || 0, s.dailyFeedKg[f.key] || 0);
          const text = days === Infinity ? 'enter daily use above' : `${days} days`;
          const low = days !== Infinity && days < 7;
          return `<li class="${low ? 'overdue' : ''}"><b>${f.label}</b>: ${text}${low ? ' · order soon' : ''}</li>`;
        }).join('')}
      </ul>
    </section>`;

  el.querySelector('#stock-form').onsubmit = (e) => {
    e.preventDefault();
    const d = new FormData(e.target);
    const feed = {};
    const daily = {};
    for (const f of FEEDS) {
      feed[f.key] = Number(d.get('stock_' + f.key)) || 0;
      daily[f.key] = Number(d.get('daily_' + f.key)) || 0;
    }
    patch('feed', feed);
    patch('dailyFeedKg', daily);
    toast('Stock updated');
    render(el);
  };
}
