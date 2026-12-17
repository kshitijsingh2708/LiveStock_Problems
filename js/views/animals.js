import { add, remove, getState } from '../store.js';
import { esc, emoji, options, toast, photoToDataURL, SPECIES } from '../ui.js';
import { ageText } from '../logic.js';

export function render(el) {
  const { animals } = getState();
  const nameOf = (id) => animals.find((a) => a.id === id)?.name || '—';
  const parentOpts = options(animals.map((a) => ({ value: a.id, label: a.name })), '', 'Unknown');

  el.innerHTML = `
    <h1>🐄 My animals</h1>
    <form id="animal-form" class="card form">
      <h2>Add an animal</h2>
      <label>Name or tag number<input name="name" required></label>
      <div class="row">
        <label>Animal<select name="species">${options(SPECIES, 'cow')}</select></label>
        <label>Sex<select name="sex"><option value="female">Female</option><option value="male">Male</option></select></label>
      </div>
      <label>Breed<input name="breed" placeholder="for example Sahiwal or Murrah"></label>
      <label>Date of birth<input type="date" name="dob"></label>
      <div class="row">
        <label>Mother<select name="damId">${parentOpts}</select></label>
        <label>Father<select name="sireId">${parentOpts}</select></label>
      </div>
      <label>Photo (optional)<input type="file" name="photo" accept="image/*"></label>
      <button class="primary big">Save animal</button>
    </form>

    <div class="grid">
      ${animals.length ? animals.map((a) => `
        <article class="card animal">
          ${a.photo
            ? `<img class="photo" src="${a.photo}" alt="Photo of ${esc(a.name)}">`
            : `<div class="photo">${emoji(a.species)}</div>`}
          <h3>${esc(a.name)}</h3>
          <p class="muted">${esc(a.species)} · ${esc(a.breed || 'breed not set')} · ${ageText(a.dob)}</p>
          <p class="muted">Mother: ${esc(nameOf(a.damId))} · Father: ${esc(nameOf(a.sireId))}</p>
          <button class="small danger" data-del="${a.id}">Remove</button>
        </article>`).join('')
        : '<p class="empty">No animals yet. Add your first one above.</p>'}
    </div>`;

  el.querySelector('#animal-form').onsubmit = async (e) => {
    e.preventDefault();
    const form = e.target;
    const d = Object.fromEntries(new FormData(form));
    const file = form.photo.files[0];
    const photo = file ? await photoToDataURL(file) : null;
    add('animals', {
      name: d.name.trim(), species: d.species, sex: d.sex, breed: d.breed.trim(),
      dob: d.dob, damId: d.damId || null, sireId: d.sireId || null, photo,
    });
    toast('Animal saved');
    render(el);
  };

  el.onclick = (e) => {
    const id = e.target.dataset.del;
    if (id && confirm('Remove this animal? Its records stay in other tabs.')) {
      remove('animals', id);
      render(el);
    }
  };
}
