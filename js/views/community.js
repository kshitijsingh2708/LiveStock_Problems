import { getState, add, remove } from '../store.js';
import { esc, toast } from '../ui.js';
import { todayKey } from '../logic.js';

export function render(el) {
  const s = getState();
  const today = todayKey();

  el.innerHTML = `
    <h1>🤝 Community</h1>

    <section class="card form">
      <h2>Ask a vet</h2>
      <p class="muted">Describe what you see, the animal's name, and how long it has been like this.</p>
      <form id="q-form">
        <label>Your name<input name="name"></label>
        <label>Question<textarea name="text" rows="4" required></textarea></label>
        <button class="primary big">Send question</button>
      </form>
      <ul class="list">
        ${s.questions.slice().reverse().map((q) => `
          <li><b>${esc(q.name || 'Farmer')}</b> · ${q.date}<br>${esc(q.text)}<br>
            <span class="tag watch">Waiting for a vet reply</span>
            <button class="small danger" data-delq="${q.id}">Remove</button></li>`).join('')
          || '<li class="empty">No questions yet.</li>'}
      </ul>
    </section>

    <section class="card form">
      <h2>Share with neighbours</h2>
      <form id="post-form">
        <label>Your name<input name="name"></label>
        <label>Advice, labour or fodder you can share<textarea name="text" rows="3" required></textarea></label>
        <button class="primary big">Post</button>
      </form>
      <ul class="list">
        ${s.posts.slice().reverse().map((p) => `
          <li><b>${esc(p.name || 'Farmer')}</b> · ${p.date}<br>${esc(p.text)}
            <button class="small danger" data-delpost="${p.id}">Remove</button></li>`).join('')
          || '<li class="empty">No posts yet.</li>'}
      </ul>
    </section>

    <section class="card">
      <h2>Quick tips</h2>
      <ul class="list">
        <li>Keep bedding clean and dry to reduce udder infections.</li>
        <li>Vaccinate on time, every time.</li>
        <li>Fresh water and green fodder help milk yield.</li>
      </ul>
    </section>`;

  el.querySelector('#q-form').onsubmit = (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    add('questions', { name: d.name.trim(), text: d.text.trim(), date: today });
    toast('Question saved');
    render(el);
  };

  el.querySelector('#post-form').onsubmit = (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    add('posts', { name: d.name.trim(), text: d.text.trim(), date: today });
    toast('Posted');
    render(el);
  };

  el.onclick = (e) => {
    const q = e.target.dataset.delq;
    const p = e.target.dataset.delpost;
    if (q) remove('questions', q);
    if (p) remove('posts', p);
    if (q || p) render(el);
  };
}
