import { getState, add, remove } from '../store.js';
import { esc, options, money, toast } from '../ui.js';
import { todayKey, financeSummary, profitPerAnimal } from '../logic.js';

const EXPENSE_TYPES = [
  { value: 'feed', label: 'Feed' },
  { value: 'medicine', label: 'Medicine' },
  { value: 'labour', label: 'Labour' },
  { value: 'other', label: 'Other' },
];

export function render(el) {
  const s = getState();
  const today = todayKey();
  const sum = financeSummary(s);
  const perAnimal = profitPerAnimal(s);
  const animalOpts = options(s.animals.map((a) => ({ value: a.id, label: a.name })), '', 'Whole farm');
  const recent = [
    ...s.expenses.map((e) => ({ ...e, kind: 'expense' })),
    ...s.income.map((i) => ({ ...i, kind: 'income' })),
  ].sort((x, y) => (y.date || '').localeCompare(x.date || '')).slice(0, 20);

  el.innerHTML = `
    <h1>💰 Money</h1>
    <section class="stats">
      <div class="stat"><b>${money(sum.income)}</b><span>Income</span></div>
      <div class="stat"><b>${money(sum.expenses)}</b><span>Expenses</span></div>
      <div class="stat ${sum.profit < 0 ? 'low' : ''}"><b>${money(sum.profit)}</b><span>Profit</span></div>
    </section>
    <p class="muted">Milk is counted at ${money(s.settings.milkPrice)} per litre. Change the price on the Home tab.</p>

    <div class="two">
      <section class="card form">
        <h2>Add expense</h2>
        <form id="exp-form">
          <label>Type<select name="category">${options(EXPENSE_TYPES)}</select></label>
          <label>Amount (₹)<input type="number" name="amount" min="0" step="1" required></label>
          <label>For<select name="animalId">${animalOpts}</select></label>
          <label>Date<input type="date" name="date" value="${today}"></label>
          <button class="primary big">Save expense</button>
        </form>
      </section>
      <section class="card form">
        <h2>Add other income</h2>
        <form id="inc-form">
          <label>What was sold or earned?<input name="label" placeholder="for example calf sold"></label>
          <label>Amount (₹)<input type="number" name="amount" min="0" step="1" required></label>
          <label>For<select name="animalId">${animalOpts}</select></label>
          <label>Date<input type="date" name="date" value="${today}"></label>
          <button class="primary big">Save income</button>
        </form>
      </section>
    </div>

    <section class="card">
      <h2>Profit by animal</h2>
      ${perAnimal.length ? `
        <div class="scroll">
          <table>
            <tr><th>Animal</th><th>Income</th><th>Costs</th><th>Profit</th></tr>
            ${perAnimal.map((p) => `
              <tr>
                <td>${esc(p.animal.name)}</td>
                <td>${money(p.income)}</td>
                <td>${money(p.cost)}</td>
                <td class="${p.profit < 0 ? 'low' : ''}">${money(p.profit)}</td>
              </tr>`).join('')}
          </table>
        </div>` : '<p class="empty">Add animals to see profit per animal.</p>'}
    </section>

    <section class="card">
      <h2>Recent entries</h2>
      <ul class="list">
        ${recent.map((r) => `
          <li>${r.kind === 'expense' ? '−' : '+'} ${money(r.amount)} · ${esc(r.kind === 'expense' ? r.category : (r.label || 'income'))} · ${r.date || ''}
            <button class="small danger" data-del="${r.kind}|${r.id}">Remove</button></li>`).join('')
          || '<li class="empty">Nothing recorded yet.</li>'}
      </ul>
    </section>`;

  el.querySelector('#exp-form').onsubmit = (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    add('expenses', { category: d.category, amount: Number(d.amount), animalId: d.animalId || null, date: d.date });
    toast('Expense saved');
    render(el);
  };

  el.querySelector('#inc-form').onsubmit = (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    add('income', { label: d.label.trim(), amount: Number(d.amount), animalId: d.animalId || null, date: d.date });
    toast('Income saved');
    render(el);
  };

  el.onclick = (e) => {
    const btn = e.target.closest('[data-del]');
    if (!btn) return;
    const [kind, id] = btn.dataset.del.split('|');
    remove(kind === 'expense' ? 'expenses' : 'income', id);
    render(el);
  };
}
