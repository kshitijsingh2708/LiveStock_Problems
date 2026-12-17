import { getState, patch, exportJSON, importJSON } from '../store.js';
import { esc, toast, money, downloadJSON } from '../ui.js';
import { todayKey, reminders, financeSummary } from '../logic.js';
import { t, getLang, setLang } from '../i18n.js';
import { speak, canSpeak } from '../voice.js';

export function render(el) {
  const s = getState();
  const today = todayKey();
  const rem = reminders(s, today);
  const milkToday = s.milk.filter((m) => m.date === today).reduce((total, m) => total + m.litres, 0);
  const fin = financeSummary(s);

  el.innerHTML = `
    <h1>${t('dashboard')}</h1>
    <section class="stats">
      <div class="stat"><b>${s.animals.length}</b><span>${t('animals')}</span></div>
      <div class="stat"><b>${Math.round(milkToday * 10) / 10} L</b><span>Milk today</span></div>
      <div class="stat"><b>${money(fin.profit)}</b><span>${t('profit')}</span></div>
    </section>

    <section class="card">
      <h2>${t('reminders')}</h2>
      <ul class="list">
        ${rem.map((r) => `<li><span class="tag ${r.kind}">${esc(r.kind)}</span> ${esc(r.text)} <small class="muted">${r.date}</small></li>`).join('')
          || `<li class="empty">${t('noReminders')}</li>`}
      </ul>
      ${canSpeak() ? '<button id="speak" class="big primary">🔊 Read reminders aloud</button>' : ''}
    </section>

    <section class="card form">
      <h2>Settings</h2>
      <label>Language
        <select id="lang">
          <option value="en">English</option>
          <option value="hi">हिन्दी (Hindi)</option>
        </select>
      </label>
      <div class="row">
        <label>Milk price (₹ per litre)<input id="milkPrice" type="number" min="0" step="0.5" value="${s.settings.milkPrice}"></label>
        <label>Low milk warning (litres per day)<input id="lowMilk" type="number" min="0" step="0.5" value="${s.settings.lowMilkLitres}"></label>
      </div>
    </section>

    <section class="card form">
      <h2>Backup</h2>
      <p class="muted">Your data is stored on this phone only. Save a backup now and then.</p>
      <button id="export" class="big">Download backup</button>
      <label>Restore from a backup file<input type="file" id="import" accept="application/json"></label>
    </section>`;

  el.querySelector('#lang').value = getLang();
  el.querySelector('#lang').onchange = (e) => {
    setLang(e.target.value);
    window.dispatchEvent(new Event('hashchange'));
  };
  el.querySelector('#milkPrice').onchange = (e) => {
    patch('settings', { milkPrice: Number(e.target.value) || 0 });
    toast('Milk price saved');
  };
  el.querySelector('#lowMilk').onchange = (e) => {
    patch('settings', { lowMilkLitres: Number(e.target.value) || 0 });
    toast('Saved');
  };
  el.querySelector('#speak')?.addEventListener('click', () => {
    const text = rem.map((r) => r.text).join('. ') || t('noReminders');
    speak(text, getLang() === 'hi' ? 'hi-IN' : 'en-IN');
  });
  el.querySelector('#export').onclick = () => downloadJSON(`livestock-backup-${today}.json`, exportJSON());
  el.querySelector('#import').onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      importJSON(await file.text());
      toast('Backup restored');
      window.dispatchEvent(new Event('hashchange'));
    } catch {
      toast('That file is not a valid backup.');
    }
  };
}
