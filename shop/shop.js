const eras = [
  ['sweet', 'Sweet Pink', '#d42371'],
  ['shine', 'Shine Purple', '#792197'],
  ['sparkle', 'Sparkle Cyan', '#008ca7'],
  ['siren', 'Siren Sea Glass', '#298765'],
  ['surge', 'Surge Tangerine', '#df4a14'],
  ['synergy', 'Synergy Ruby', '#ac163a'],
];
const products = {
  tee: { name: 'Tee', price: '$24.99 USD', detail: 'White cotton crewneck with the retro two-line print.', fits: ['Fitted', 'Relaxed unisex'], sizes: ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'] },
  hoodie: { name: 'Hoodie', price: '$59.99 USD', detail: 'Black pullover with the Flirt Responsibly print.', fits: ['Relaxed unisex'], sizes: ['S', 'M', 'L', 'XL', '2XL', '3XL'] },
  hat: { name: 'Hat', price: '$34.99 USD', detail: 'Black adjustable cap with the Flirt Responsibly front mark.', fits: [], sizes: ['Adjustable'] },
};
const byId = (id) => document.getElementById(id);
const form = byId('product-form');
let collection = 'flirt';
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
  const isBold = collection === 'sweetie-bold';
  const isSweetie = isBold || collection === 'sweeties';
  byId('product-title').textContent = (isBold ? 'Sweetie Bold' : isSweetie ? 'Sweetie' : 'Flirt Responsibly') + ' ' + item.name;
  byId('price').textContent = item.price;
  byId('product-detail').textContent = isSweetie ? 'The Sweetie wordmark in your era color.' : item.detail;
  byId('mockup').dataset.collection = isSweetie ? 'sweeties' : collection;
  byId('mockup').dataset.product = id;
  byId('garment').src = 'media/' + id + '.webp';
  byId('garment').alt = item.name + ' mockup';
  byId('fit-wrap').hidden = item.fits.length === 0;
  byId('fit').disabled = item.fits.length === 0;
  byId('fit').replaceChildren(...item.fits.map((fit) => new Option(fit)));
  byId('size').replaceChildren(...item.sizes.map((size) => new Option(size)));
  setDesign();
}
function setDesign() {
  const [id, name, color] = eras.find(([key]) => key === form.elements.era.value);
  byId('era-name').textContent = name;
  byId('mockup').style.setProperty('--ink', color);
  const design = form.elements.design.value;
  const isBold = collection === 'sweetie-bold';
  const isSweetie = isBold || collection === 'sweeties';
  const original = design === 'Original';
  const eraSlug = name.toLowerCase().replaceAll(' ', '-');
  const mockup = byId('mockup');
  mockup.dataset.design = design;
  if (isSweetie) {
    const designSlug = design.toLowerCase().replaceAll(' ', '-');
    mockup.style.setProperty('--sweetie-art', 'url(media/sweetie-' + (isBold ? 'bold-' : '') + eraSlug + '-' + designSlug + '.webp)');
  }
  const photo = byId('lifestyle');
  const productType = byId('product').value;
  const isTee = productType === 'tee';
  const shopifyTees = {
    sweet: 'flirt-responsibly-tee-sweet-pink?variant=68296801812758',
    shine: 'flirt-responsibly-tee-shine-purple?variant=68297842163990',
    sparkle: 'flirt-responsibly-tee-sparkle-cyan?variant=68297912910102',
    siren: 'flirt-responsibly-tee-siren-sea-glass?variant=68297940730134',
    surge: 'flirt-responsibly-tee-surge-tangerine?variant=68297944269078',
    synergy: 'flirt-responsibly-tee-synergy-ruby?variant=68297967698198',
  };
  const shopifyHoodies = {
    shine: 'flirt-responsibly-hoodie-shine-purple',
    sparkle: 'flirt-responsibly-hoodie-sparkle-cyan',
    siren: 'flirt-responsibly-hoodie-siren-sea-glass',
    surge: 'flirt-responsibly-hoodie-surge-tangerine',
    synergy: 'flirt-responsibly-hoodie-synergy-ruby',
    sweet: 'flirt-responsibly-hoodie-sweet-pink',
  };
  const shopifyHats = {
    sweet: 'flirt-responsibly-hat-sweet-pink',
    shine: 'flirt-responsibly-hat-shine-purple',
    sparkle: 'flirt-responsibly-hat-sparkle-cyan',
    siren: 'flirt-responsibly-hat-siren-sea-glass',
    surge: 'flirt-responsibly-hat-surge-tangerine',
    synergy: 'flirt-responsibly-hat-synergy-ruby',
  };
  const shopifyProducts = { tee: shopifyTees, hoodie: shopifyHoodies, hat: shopifyHats };
  const productPath = isSweetie
    ? 'sweetie-' + (isBold ? 'bold-' : '') + productType + '-' + eraSlug
    : shopifyProducts[productType][id];
  const available = Boolean(productPath && original);
  const buy = byId('shopify-buy');
  buy.hidden = !available;
  if (available) {
    buy.href = 'https://jahntella.myshopify.com/products/' + productPath;
    buy.textContent = 'Buy ' + name + ' ' + products[productType].name + ' ↗';
  }
  byId('product-status').textContent = available ? 'Available to order' : 'Coming Soon';
  byId('checkout-note').textContent = available
    ? 'Choose your available options on Shopify.'
    : 'Product preview · Orders open once this design launches.';

  photo.hidden = !original || (isSweetie && !isTee);
  if (!photo.hidden) {
    let photoPrefix = isTee ? 'tee-' : 'hoodie-cap-';
    if (isSweetie) {
      photoPrefix = isBold ? 'sweetie-tee-photo-' : 'sweetie-original-tee-photo-';
    }
    photo.src = 'media/' + photoPrefix + id + '.webp' + (!isSweetie && isTee ? '?v=4' : '');
    photo.alt = 'Jahntella wearing the ' + name + (isBold ? ' Sweetie Bold ' : isSweetie ? ' Sweetie ' : ' Flirt Responsibly ') + (isTee ? 'tee' : 'hoodie and curved-bill cap');
  }
}
byId('product-picks').querySelectorAll('button').forEach((button) => {
  button.addEventListener('click', () => {
    byId('product').value = button.dataset.product;
    byId('product-picks').querySelectorAll('button').forEach((target) => target.setAttribute('aria-pressed', String(target === button)));
    setProduct();
  });
});
const collectionButtons = [...byId('collections').querySelectorAll('button')];
function selectCollection(button) {
  if (collection !== button.dataset.collection) {
    form.elements.design.value = 'Original';
  }
  collection = button.dataset.collection;
  byId('active-collection').textContent = button.textContent.trim();
  collectionButtons.forEach((target) => target.setAttribute('aria-pressed', String(target === button)));
  setProduct();
}
function flipCollection(direction) {
  const index = collectionButtons.findIndex((button) => button.dataset.collection === collection);
  const next = (index + direction + collectionButtons.length) % collectionButtons.length;
  selectCollection(collectionButtons[next]);
}
collectionButtons.forEach((button) => button.addEventListener('click', () => selectCollection(button)));
byId('previous-collection').addEventListener('click', () => flipCollection(-1));
byId('next-collection').addEventListener('click', () => flipCollection(1));
form.elements.design.forEach((input) => input.addEventListener('change', setDesign));
form.elements.era.forEach((input) => input.addEventListener('change', setDesign));
form.addEventListener('submit', (event) => event.preventDefault());
const requestedCollection = new URLSearchParams(window.location.search).get('line');
selectCollection(collectionButtons.find((button) => button.dataset.collection === requestedCollection) || collectionButtons[0]);
