import { getState, add } from '../store.js';
import { esc, emoji, options, toast } from '../ui.js';
import { todayKey, heatNext, calvingDate, latestBy } from '../logic.js';

export function render(el) {
  const s = getState();
  const today = todayKey();
  const females = s.animals.filter((a) => a.sex === 'female');
  const femaleOpts = options(females.map((a) => ({ value: a.id, label: a.name })), '', 'Choose animal');
  const allOpts = options(s.animals.map((a) => ({ value: a.id, label: a.name })), '', 'Choose animal');

  const expected = females.map((a) => {
    const heat = heatNext(s.heat, a.id);
    const b = latestBy(s.breedings.filter((x) => x.animalId === a.id), 'date');
    const calving = b
      ? ` · calving around <b>${calvingDate(b, a.species)}</b> (after ${b.method === 'AI' ? 'AI' : 'natural breeding'} on ${b.date})`
      : '';
    return `<li>${emoji(a.species)} <b>${esc(a.name)}</b>: next heat ${heat || 'not logged yet'}${calving}</li>`;
  });

  const weights = s.weights.slice().sort((x, y) => y.date.localeCompare(x.date)).slice(0, 10);

  el.innerHTML = `
    <h1>🐣 Breeding</h1>
    <div class="two">
      <section class="card form">
        <h2>Log a heat</h2>
        <form id="heat-form">
          <label>Animal<select name="animalId" required>${femaleOpts}</select></label>
          <label>Date<input type="date" name="date" value="${today}" required></label>
          <button class="primary big">Save heat</button>
        </form>
      </section>
      <section class="card form">
        <h2>Log breeding</h2>
        <form id="breed-form">
          <label>Animal<select name="animalId" required>${femaleOpts}</select></label>
          <label>Date<input type="date" name="date" value="${today}" required></label>
          <label>Method<select name="method"><option value="AI">Artificial insemination</option><option value="natural">Natural</option></select></label>
          <label>Bull or semen used<input name="sire"></label>
          <button class="primary big">Save breeding</button>
        </form>
      </section>
    </div>

    <section class="card">
      <h2>Expected dates</h2>
      <ul class="list">${expected.join('') || '<li class="empty">Add female animals first.</li>'}</ul>
    </section>

    <section class="card form">
      <h2>Calf growth log</h2>
      <form id="weight-form">
        <label>Animal<select name="animalId" required>${allOpts}</select></label>
        <div class="row">
          <label>Date<input type="date" name="date" value="${today}" required></label>
          <label>Weight (kg)<input type="number" name="kg" min="1" step="0.5" required></label>
        </div>
        <button class="primary big">Save weight</button>
      </form>
      <ul class="list">
        ${weights.map((w) => {
          const a = s.animals.find((x) => x.id === w.animalId);
          return `<li>${esc(a ? a.name : 'Animal')}: ${w.kg} kg on ${w.date}</li>`;
        }).join('') || '<li class="empty">No weights logged yet.</li>'}
      </ul>
    </section>`;

  el.querySelector('#heat-form').onsubmit = (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    add('heat', { animalId: d.animalId, date: d.date });
    toast('Heat saved');
    render(el);
  };

  el.querySelector('#breed-form').onsubmit = (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    add('breedings', { animalId: d.animalId, date: d.date, method: d.method, sire: d.sire.trim() });
    toast('Breeding saved');
    render(el);
  };

  el.querySelector('#weight-form').onsubmit = (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    add('weights', { animalId: d.animalId, date: d.date, kg: Number(d.kg) });
    toast('Weight saved');
    render(el);
  };
}
