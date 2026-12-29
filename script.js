const PRODUCTS = [
  {id:'linen-shirt',name:'The Sunday Linen Shirt',category:'Fashion',price:68,rating:'4.9',badge:'A little favorite',image:'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=720&q=82'},
  {id:'everyday-tote',name:'The Everyday Tote',category:'Fashion',price:54,rating:'4.8',badge:'Made to go',image:'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=720&q=82'},
  {id:'headphones',name:'Soft Sound Headphones',category:'Electronics',price:89,rating:'4.9',badge:'Fan favorite',image:'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=720&q=82'},
  {id:'watch',name:'The Daylight Watch',category:'Electronics',price:119,rating:'4.7',badge:'New little thing',image:'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=720&q=82'},
  {id:'serum',name:'Cloud Nine Face Serum',category:'Beauty',price:32,rating:'4.8',badge:'Daily ritual',image:'https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=720&q=82'},
  {id:'lip-balm',name:'Peach Please Lip Balm',category:'Beauty',price:16,rating:'4.9',badge:'Pocket-sized joy',image:'https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=720&q=82'},
  {id:'ceramic-mug',name:'Slow Morning Ceramic Mug',category:'Lifestyle',price:28,rating:'4.9',badge:'Slow down',image:'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=720&q=82'},
  {id:'scented-candle',name:'Sunday Somewhere Candle',category:'Lifestyle',price:36,rating:'4.8',badge:'Set the mood',image:'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=720&q=82'}
];

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const money = value => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(value);

let category = 'All';
let timer;

function readCart(){
  try {
    const items = JSON.parse(localStorage.getItem('shopsmart-cart') || '[]');
    return Array.isArray(items)
      ? items.filter(item => PRODUCTS.some(product => product.id === item.id) && Number.isInteger(item.qty) && item.qty > 0)
      : [];
  } catch {
    return [];
  }
}

let cart = readCart();

function productCard(product){
  return `
    <article class="product-card">
      <div class="product-image">
        <img src="${product.image}" alt="${product.name}" loading="lazy">
        <span class="product-badge">${product.badge}</span>
        <button class="wish-button" aria-label="Save ${product.name}">♡</button>
      </div>
      <div class="product-info">
        <div class="product-top">
          <h3 class="product-name">${product.name}</h3>
          <span class="product-price">${money(product.price)}</span>
        </div>
        <p class="product-category">${product.category}</p>
        <div class="product-meta">
          <span class="rating"><span>★</span> ${product.rating}</span>
          <button class="add-button" data-add="${product.id}">Add to bag +</button>
        </div>
      </div>
    </article>`;
}

function renderProducts(){
  const query = $('#productSearch').value.trim().toLowerCase();
  const items = PRODUCTS.filter(product =>
    (category === 'All' || product.category === category) &&
    (product.name + ' ' + product.category).toLowerCase().includes(query)
  );

  $('#productGrid').innerHTML = items.map(productCard).join('');
  $('#emptyState').classList.toggle('hidden', items.length > 0);
  $('#productGrid').classList.toggle('hidden', !items.length);
}

function renderRecommendations(){
  const picks = [PRODUCTS[1], PRODUCTS[4]];
  $('#recommendGrid').innerHTML = picks.map(product => `
    <article class="recommend-card">
      <img src="${product.image}" alt="${product.name}" loading="lazy">
      <div><strong>${product.name}</strong><span>${money(product.price)}</span></div>
    </article>`).join('');
}

function renderCart(){
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  const total = cart.reduce((sum, item) =>
    sum + PRODUCTS.find(product => product.id === item.id).price * item.qty, 0
  );

  $('#cartCount').textContent = count;
  $('#drawerCount').textContent = `(${count})`;
  $('#cartTotal').textContent = money(total);

  $('#cartItems').innerHTML = cart.map(item => {
    const product = PRODUCTS.find(entry => entry.id === item.id);
    return `
      <article class="cart-item">
        <img src="${product.image}" alt="">
        <div>
          <h3>${product.name}</h3>
          <p>${product.category}</p>
          <div class="cart-item-bottom">
            <div class="quantity-control">
              <button data-qty="${product.id}" data-change="-1" aria-label="Decrease quantity">−</button>
              <span>${item.qty}</span>
              <button data-qty="${product.id}" data-change="1" aria-label="Increase quantity">+</button>
            </div>
            <button class="remove-item" data-remove="${product.id}">Remove</button>
          </div>
        </div>
        <span class="cart-item-price">${money(product.price * item.qty)}</span>
      </article>`;
  }).join('');

  $('#cartEmpty').classList.toggle('hidden', count > 0);
  $('#cartFooter').classList.toggle('hidden', !count);
  $('#checkoutMessage').textContent = '';
}

function persistCart(){
  localStorage.setItem('shopsmart-cart', JSON.stringify(cart));
  renderCart();
}

function showToast(message){
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(timer);
  timer = setTimeout(() => toast.classList.remove('show'), 2100);
}

function addToCart(id){
  const product = PRODUCTS.find(item => item.id === id);
  const existing = cart.find(item => item.id === id);

  if (existing) existing.qty++;
  else cart.push({id, qty:1});

  persistCart();
  showToast(`${product.name} added to your bag`);
}

function openCart(){
  $('#cartDrawer').classList.add('open');
  $('#cartOverlay').classList.add('open');
  $('#cartDrawer').setAttribute('aria-hidden','false');
  document.body.classList.add('cart-locked');
  $('#cartClose').focus();
}

function closeCart(){
  $('#cartDrawer').classList.remove('open');
  $('#cartOverlay').classList.remove('open');
  $('#cartDrawer').setAttribute('aria-hidden','true');
  document.body.classList.remove('cart-locked');
}

$('#productGrid').addEventListener('click', event => {
  const addButton = event.target.closest('[data-add]');
  const wishButton = event.target.closest('.wish-button');

  if (addButton) addToCart(addButton.dataset.add);

  if (wishButton){
    wishButton.classList.toggle('liked');
    wishButton.textContent = wishButton.classList.contains('liked') ? '♥' : '♡';
    showToast(wishButton.classList.contains('liked')
      ? 'Saved to your favorites'
      : 'Removed from your favorites'
    );
  }
});

$('#filterList').addEventListener('click', event => {
  const button = event.target.closest('[data-filter]');
  if (!button) return;

  category = button.dataset.filter;
  $$('.filter-chip').forEach(chip => chip.classList.toggle('active', chip === button));
  renderProducts();
});

$$('.category-card').forEach(button => {
  button.addEventListener('click', () => {
    $('#filterList')
      .querySelector(`[data-filter="${button.dataset.category}"]`)
      .click();
    $('#products').scrollIntoView({behavior:'smooth'});
  });
});

$('#productSearch').addEventListener('input', renderProducts);

$('#clearSearch').addEventListener('click', () => {
  $('#productSearch').value = '';
  category = 'All';
  $$('.filter-chip').forEach(chip =>
    chip.classList.toggle('active', chip.dataset.filter === 'All')
  );
  renderProducts();
});

$('.search-trigger').addEventListener('click', () => {
  $('#products').scrollIntoView({behavior:'smooth'});
  setTimeout(() => $('#productSearch').focus(), 350);
});

$('#cartOpen').addEventListener('click', openCart);
$('#cartClose').addEventListener('click', closeCart);
$('#cartOverlay').addEventListener('click', closeCart);

$('#startShopping').addEventListener('click', () => {
  closeCart();
  $('#products').scrollIntoView({behavior:'smooth'});
});

$('#cartItems').addEventListener('click', event => {
  const quantityButton = event.target.closest('[data-qty]');
  const removeButton = event.target.closest('[data-remove]');

  if (quantityButton){
    const item = cart.find(entry => entry.id === quantityButton.dataset.qty);
    item.qty += Number(quantityButton.dataset.change);
    if (item.qty < 1) cart = cart.filter(entry => entry !== item);
    persistCart();
  }

  if (removeButton){
    cart = cart.filter(item => item.id !== removeButton.dataset.remove);
    persistCart();
  }
});

$('#checkoutButton').addEventListener('click', () => {
  $('#checkoutMessage').textContent = 'Checkout is a demo feature. Your bag is saved on this device.';
});

$('#menuToggle').addEventListener('click', () => {
  $('#mobileNav').classList.toggle('open');
});

$$('.mobile-nav a').forEach(link => {
  link.addEventListener('click', () => $('#mobileNav').classList.remove('open'));
});

document.addEventListener('keydown', event => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k'){
    event.preventDefault();
    $('#products').scrollIntoView({behavior:'smooth'});
    setTimeout(() => $('#productSearch').focus(), 350);
  }

  if (event.key === 'Escape'){
    closeCart();
    $('#mobileNav').classList.remove('open');
  }
});

$('#contactForm').addEventListener('submit', event => {
  event.preventDefault();
  $('#formFeedback').textContent = 'Thanks for the note — it means a lot!';
  event.currentTarget.reset();
});

renderProducts();
renderRecommendations();
renderCart();
