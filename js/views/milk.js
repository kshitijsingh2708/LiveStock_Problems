import { getState, add, remove } from '../store.js';
import { esc, emoji, options, toast } from '../ui.js';
import { todayKey, addDays, lowYieldAnimals } from '../logic.js';
import { listenOnce, parseNumber, canListen } from '../voice.js';

const round1 = (n) => Math.round(n * 10) / 10;

export function render(el) {
  const s = getState();
  const today = todayKey();
  const cows = s.animals.filter((a) => a.sex === 'female');
  const days = [...Array(14)].map((_, i) => addDays(today, i - 13));
  const totals = days.map((d) => ({
    d, litres: round1(s.milk.filter((m) => m.date === d).reduce((total, m) => total + m.litres, 0)),
  }));
  const max = Math.max(1, ...totals.map((t) => t.litres));
  const low = lowYieldAnimals(cows, s.milk, today, s.settings.lowMilkLitres);
  const todayLog = s.milk.filter((m) => m.date === today).slice().reverse();

  el.innerHTML = `
    <h1>🥛 Milk</h1>

    <section class="card form">
      <h2>Log milk</h2>
      ${cows.length ? '' : '<p class="empty">Add female animals first (Animals tab).</p>'}
      <form id="milk-form">
        <label>Animal<select name="animalId" required>${options(cows.map((a) => ({ value: a.id, label: a.name })), '', 'Choose animal')}</select></label>
        <div class="row">
          <label>Milking time<select name="session"><option value="AM">Morning</option><option value="PM">Evening</option></select></label>
          <label>Litres<input id="litres" name="litres" type="number" inputmode="decimal" min="0" step="0.5" value="2" required></label>
        </div>
        <div class="row3">
          <button type="button" class="big" id="minus">−0.5</button>
          <button type="button" class="big" id="plus">+0.5</button>
          ${canListen() ? '<button type="button" class="big" id="mic">🎤 Say litres</button>' : '<span></span>'}
        </div>
        <button class="primary big">Save milk</button>
      </form>
    </section>

    <section class="card">
      <h2>Last 14 days (total litres)</h2>
      <div class="bars">
        ${totals.map((t) => `
          <div class="bar-wrap" title="${t.d}: ${t.litres} L">
            <div class="bar" style="height:${(t.litres / max) * 100}%"></div>
            <small>${t.d.slice(8)}</small>
          </div>`).join('')}
      </div>
    </section>

    <section class="card">
      <h2>Low milk</h2>
      <p class="muted">Animals giving less than ${s.settings.lowMilkLitres} litres a day over the last 14 days. Change the limit on the Home tab.</p>
      <ul class="list">
        ${low.map((a) => `<li>${emoji(a.species)} ${esc(a.name)}: think about feed, health, or whether to keep her.</li>`).join('')
          || '<li>No low-yield animals. Well done!</li>'}
      </ul>
    </section>

    <section class="card">
      <h2>Today's entries</h2>
      <ul class="list">
        ${todayLog.map((m) => {
          const a = s.animals.find((x) => x.id === m.animalId);
          return `<li>${esc(a ? a.name : 'Animal')} · ${m.session === 'AM' ? 'Morning' : 'Evening'} · ${m.litres} L
            <button class="small danger" data-delmilk="${m.id}">Remove</button></li>`;
        }).join('') || '<li class="empty">Nothing logged yet today.</li>'}
      </ul>
    </section>`;

  const litres = el.querySelector('#litres');
  const bump = (step) => { litres.value = Math.max(0, round1((Number(litres.value) || 0) + step)); };
  el.querySelector('#plus').onclick = () => bump(0.5);
  el.querySelector('#minus').onclick = () => bump(-0.5);

  el.querySelector('#mic')?.addEventListener('click', () => {
    const started = listenOnce((text) => {
      const n = parseNumber(text);
      if (n !== null) {
        litres.value = n;
        toast(`Heard ${n} litres`);
      } else {
        toast(`Heard "${text}". Please say the number.`);
      }
    });
    if (!started) toast('Voice input is not supported on this device.');
  });

  el.querySelector('#milk-form').onsubmit = (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    add('milk', { animalId: d.animalId, session: d.session, litres: Number(d.litres), date: today });
    toast('Milk saved');
    render(el);
  };

  el.onclick = (e) => {
    const btn = e.target.closest('[data-delmilk]');
    if (btn) {
      remove('milk', btn.dataset.delmilk);
      render(el);
    }
  };
}
