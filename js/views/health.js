import { getState, add, remove } from '../store.js';
import { esc, emoji, options, toast } from '../ui.js';
import { VACCINES, SYMPTOMS, nextVaccineDue, symptomAdvice, safeToSellDate, todayKey } from '../logic.js';

const picked = new Set(); // symptom ids the farmer has tapped

export function render(el) {
  const s = getState();
  const today = todayKey();
  const dueRows = s.animals
    .flatMap((a) => nextVaccineDue(a, s.vaccines, today).map((v) => ({ ...v, animal: a })))
    .sort((x, y) => x.due.localeCompare(y.due));
  const treatments = s.treatments.slice().sort((x, y) => y.date.localeCompare(x.date));
  const animalOpts = options(s.animals.map((a) => ({ value: a.id, label: a.name })), '', 'Choose animal');

  el.innerHTML = `
    <h1>💉 Health</h1>

    <section class="card">
      <h2>Vaccines</h2>
      ${s.animals.length ? '' : '<p class="empty">Add animals first. Their vaccine dates appear here.</p>'}
      <ul class="list">
        ${dueRows.map((v) => `
          <li class="${v.overdue ? 'overdue' : ''}">
            ${emoji(v.animal.species)} <b>${esc(v.animal.name)}</b>: ${esc(VACCINES[v.vaccine].label)},
            ${v.overdue ? 'overdue since' : 'due'} ${v.due}
            <button class="small" data-given="${v.animal.id}|${v.vaccine}">Given today</button>
          </li>`).join('')}
      </ul>
    </section>

    <section class="card">
      <h2>Symptom checker</h2>
      <p class="muted">Tap everything you can see.</p>
      <div class="chips">
        ${SYMPTOMS.map((x) => `<button class="chip ${picked.has(x.id) ? 'on' : ''}" data-sym="${x.id}">${esc(x.label)}</button>`).join('')}
      </div>
      <button class="primary big" data-check>What should I do?</button>
      <p id="advice" class="advice" role="status"></p>
    </section>

    <section class="card form">
      <h2>Treatments</h2>
      <form id="treat-form">
        <label>Animal<select name="animalId" required>${animalOpts}</select></label>
        <label>Medicine<input name="medicine" required></label>
        <div class="row">
          <label>Date<input type="date" name="date" value="${today}" required></label>
          <label>Days before milk or meat can be sold<input type="number" name="withdrawalDays" min="0" value="7" required></label>
        </div>
        <button class="primary big">Save treatment</button>
      </form>
      <ul class="list">
        ${treatments.map((t) => {
          const a = s.animals.find((x) => x.id === t.animalId);
          return `<li>${esc(a ? a.name : 'Unknown animal')}: ${esc(t.medicine)} on ${t.date}.
            Safe to sell from <b>${safeToSellDate(t)}</b>
            <button class="small danger" data-deltreat="${t.id}">Remove</button></li>`;
        }).join('')}
      </ul>
    </section>`;

  el.querySelector('#treat-form').onsubmit = (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    add('treatments', {
      animalId: d.animalId, medicine: d.medicine.trim(), date: d.date, withdrawalDays: Number(d.withdrawalDays),
    });
    toast('Treatment saved');
    render(el);
  };

  el.onclick = (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    if (btn.dataset.given) {
      const [animalId, vaccine] = btn.dataset.given.split('|');
      add('vaccines', { animalId, vaccine, date: today });
      toast('Vaccine recorded');
      return render(el);
    }
    if (btn.dataset.sym) {
      const id = btn.dataset.sym;
      const on = picked.has(id);
      on ? picked.delete(id) : picked.add(id);
      btn.classList.toggle('on', !on);
      return;
    }
    if (btn.hasAttribute('data-check')) {
      const result = symptomAdvice([...picked]);
      const p = el.querySelector('#advice');
      p.className = `advice ${result.level}`;
      p.textContent = result.text;
      return;
    }
    if (btn.dataset.deltreat) {
      remove('treatments', btn.dataset.deltreat);
      render(el);
    }
  };
}
