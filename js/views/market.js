import { getState, add, remove } from '../store.js';
import { esc, emoji, options, money, toast } from '../ui.js';

export function render(el) {
  const s = getState();
  const animalOpts = options(s.animals.map((a) => ({ value: a.id, label: a.name })), '', 'Not one of my animals');

  el.innerHTML = `
    <h1>🛒 Market</h1>
    <p class="muted">Local milk price: ${money(s.settings.milkPrice)} per litre (set on the Home tab). Compare with nearby dairies before you sell.</p>

    <section class="card form">
      <h2>List an animal for sale</h2>
      <form id="list-form">
        <label>Animal from my list<select name="animalId">${animalOpts}</select></label>
        <label>Description<input name="title" placeholder="for example 3-year Murrah buffalo, in milk"></label>
        <div class="row">
          <label>Asking price (₹)<input type="number" name="price" min="0" step="500" required></label>
          <label>Contact number<input type="tel" name="phone" inputmode="tel"></label>
        </div>
        <button class="primary big">Post listing</button>
      </form>
    </section>

    <section class="grid">
      ${s.listings.map((l) => {
        const a = s.animals.find((x) => x.id === l.animalId);
        const title = a ? `${a.name} (${a.species}${a.breed ? ', ' + a.breed : ''})` : l.title;
        const text = `${title}: ${money(l.price)}${l.phone ? '. Call ' + l.phone : ''}`;
        return `
          <article class="card">
            <h3>${emoji(a?.species)} ${esc(title)}</h3>
            <p class="big-price">${money(l.price)}</p>
            ${l.phone ? `<p>📞 ${esc(l.phone)}</p>` : ''}
            <a class="small link" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(text)}">Share on WhatsApp</a>
            <button class="small danger" data-del="${l.id}">Remove</button>
          </article>`;
      }).join('') || '<p class="empty">No listings yet.</p>'}
    </section>`;

  el.querySelector('#list-form').onsubmit = (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    add('listings', { animalId: d.animalId || null, title: d.title.trim(), price: Number(d.price), phone: d.phone.trim() });
    toast('Listing posted');
    render(el);
  };

  el.onclick = (e) => {
    const id = e.target.dataset.del;
    if (id) {
      remove('listings', id);
      render(el);
    }
  };
}
