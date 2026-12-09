const eras = [
  ['sweet', 'Sweet Pink', '#d42371'],
  ['shine', 'Shine Purple', '#792197'],
  ['sparkle', 'Sparkle Cyan', '#008ca7'],
  ['siren', 'Siren Sea Glass', '#298765'],
  ['surge', 'Surge Tangerine', '#df4a14'],
  ['synergy', 'Synergy Ruby', '#ac163a'],
];
const products = {
  tee: { name: 'Tee', detail: 'White cotton crewneck with the retro two-line print.', fits: ['Fitted', 'Relaxed unisex'], sizes: ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'] },
  hoodie: { name: 'Hoodie', detail: 'Black pullover with the Flirt Responsibly print.', fits: ['Relaxed unisex'], sizes: ['S', 'M', 'L', 'XL', '2XL', '3XL'] },
  hat: { name: 'Hat', detail: 'Black adjustable cap with the Flirt Responsibly front mark.', fits: [], sizes: ['Adjustable'] },
};
const byId = (id) => document.getElementById(id);
const form = byId('product-form');
const bagDialog = byId('bag');
const storageKey = 'jahntella-sweet-shop-bag-v1';
let bag = [];
try {
  const stored = JSON.parse(localStorage.getItem(storageKey));
  if (Array.isArray(stored)) bag = stored.filter((item) => typeof item === 'string');
} catch {
  // A blocked or invalid browser store leaves an empty bag.
}
eras.forEach(([id, name, color], index) => {
  const label = document.createElement('label');
  const input = document.createElement('input');
  const swatch = document.createElement('span');
  input.type = 'radio';
  input.name = 'era';
  input.value = id;
  input.checked = index === 0;
  input.setAttribute('aria-label', name);
  label.title = name;
  swatch.style.setProperty('--swatch', color);
  label.append(input, swatch);
  byId('eras').append(label);
});
function setProduct() {
  const id = byId('product').value;
  const item = products[id];
  byId('product-title').textContent = 'Flirt Responsibly ' + item.name;
  byId('product-detail').textContent = item.detail;
  byId('mockup').dataset.product = id;
  byId('garment').src = 'media/' + id + '.webp';
  byId('garment').alt = item.name + ' mockup';
  byId('fit-wrap').hidden = item.fits.length === 0;
  byId('fit').disabled = item.fits.length === 0;
  byId('fit').replaceChildren(...item.fits.map((fit) => new Option(fit)));
  byId('size').replaceChildren(...item.sizes.map((size) => new Option(size)));
}
function setDesign() {
  const [id, name, color] = eras.find(([key]) => key === form.elements.era.value);
  byId('era-name').textContent = name;
  byId('mockup').style.setProperty('--ink', color);
  byId('mockup').dataset.design = form.elements.design.value;
  byId('lifestyle').src = 'media/' + id + '.webp';
  byId('lifestyle').alt = 'Jahntella wearing the ' + name + ' tee';
}
function renderBag() {
  byId('count').textContent = String(bag.length);
  const list = byId('bag-items');
  list.replaceChildren();
  if (!bag.length) {
    const empty = document.createElement('li');
    empty.textContent = 'Your bag is empty.';
    list.append(empty);
  }
  bag.forEach((item, index) => {
    const row = document.createElement('li');
    const name = document.createElement('span');
    const remove = document.createElement('button');
    name.textContent = item;
    remove.textContent = 'Remove';
    remove.type = 'button';
    remove.className = 'outline';
    remove.addEventListener('click', () => {
      bag.splice(index, 1);
      saveBag();
      const next = list.querySelectorAll('button');
      (next[Math.min(index, next.length - 1)] || bagDialog.querySelector('button')).focus();
    });
    row.append(name, remove);
    list.append(row);
  });
}
function saveBag() {
  try { localStorage.setItem(storageKey, JSON.stringify(bag)); } catch {
    // The bag still works for the current page when storage is disabled.
  }
  renderBag();
}
byId('product').addEventListener('change', setProduct);
form.elements.design.forEach((input) => input.addEventListener('change', setDesign));
form.elements.era.forEach((input) => input.addEventListener('change', setDesign));
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const formData = new FormData(form);
  const name = products[formData.get('product')].name;
  const era = eras.find(([id]) => id === formData.get('era'))[1];
  bag.push(['Flirt Responsibly ' + name, era, formData.get('design'), formData.get('fit'), formData.get('size')].filter(Boolean).join(' · '));
  saveBag();
  byId('notice').textContent = 'Added to your bag.';
});
byId('open-bag').addEventListener('click', () => bagDialog.showModal());
setProduct();
setDesign();
renderBag();
