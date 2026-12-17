import { getState, patch } from '../store.js';
import { esc, toast } from '../ui.js';
import { schemeSuggestions } from '../logic.js';

const QUESTIONS = [
  { key: 'hasLivestock', label: 'I keep cattle, buffalo, goats or sheep' },
  { key: 'hasKCC', label: 'I already have a Kisan Credit Card' },
  { key: 'vaccinesOverdue', label: 'Some vaccines are overdue on my farm' },
];

export function render(el) {
  const answers = getState().schemeAnswers;
  const suggestions = schemeSuggestions(answers);

  el.innerHTML = `
    <h1>🏛️ Schemes and services</h1>

    <section class="card form">
      <h2>Quick check</h2>
      <p class="muted">Tick what applies to you. This is a guide, not an official decision.</p>
      <form id="scheme-form">
        ${QUESTIONS.map((q) => `
          <label class="check"><input type="checkbox" name="${q.key}" ${answers[q.key] ? 'checked' : ''}> ${esc(q.label)}</label>`).join('')}
        <button class="primary big">Show schemes</button>
      </form>
    </section>

    <section class="card">
      <h2>Schemes you may qualify for</h2>
      <ul class="list">
        ${suggestions.map((x) => `<li><b>${esc(x.name)}</b><br><span class="muted">${esc(x.why)}</span></li>`).join('')
          || '<li class="empty">Tick the boxes above to see suggestions.</li>'}
      </ul>
    </section>

    <section class="card">
      <h2>Where to get help</h2>
      <ul class="list">
        <li>Your nearest animal husbandry or veterinary office</li>
        <li>Your bank branch, for Kisan Credit Card applications</li>
        <li>Your local artificial insemination centre</li>
        <li>Your nearest milk collection point or dairy cooperative</li>
      </ul>
      <p class="muted">Scheme rules change. Confirm eligibility and documents with the official office before you apply.</p>
    </section>`;

  el.querySelector('#scheme-form').onsubmit = (e) => {
    e.preventDefault();
    const values = {};
    for (const q of QUESTIONS) values[q.key] = e.target.elements[q.key].checked;
    patch('schemeAnswers', values);
    toast('Updated');
    render(el);
  };
}
