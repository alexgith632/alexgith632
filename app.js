const productForm = document.getElementById('product-form');
const productList = document.getElementById('product-list');
const cartList = document.getElementById('cart-list');
const salesList = document.getElementById('sales-list');
const subtotalElement = document.getElementById('subtotal');
const totalElement = document.getElementById('total');
const discountInput = document.getElementById('discount');
const checkoutButton = document.getElementById('checkout');

const productTemplate = document.getElementById('product-template');
const cartTemplate = document.getElementById('cart-template');

const formatCurrency = value =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

const state = {
  products: [
    { id: crypto.randomUUID(), name: 'Teclado mecânico', price: 249.9, stock: 7 },
    { id: crypto.randomUUID(), name: 'Headset gamer', price: 189.5, stock: 4 },
    { id: crypto.randomUUID(), name: 'Webcam HD', price: 149.0, stock: 6 },
  ],
  cart: [],
  sales: [],
};

function renderProducts() {
  productList.innerHTML = '';

  if (!state.products.length) {
    productList.innerHTML = '<li class="empty">Nenhum produto cadastrado.</li>';
    return;
  }

  state.products.forEach(product => {
    const node = productTemplate.content.cloneNode(true);
    node.querySelector('.title').textContent = product.name;
    node.querySelector('.meta').textContent = `${formatCurrency(product.price)} • Estoque: ${product.stock}`;

    const addButton = node.querySelector('.add');
    addButton.disabled = product.stock < 1;
    addButton.textContent = product.stock < 1 ? 'Sem estoque' : 'Adicionar ao carrinho';
    addButton.addEventListener('click', () => addToCart(product.id));

    productList.appendChild(node);
  });
}

function renderCart() {
  cartList.innerHTML = '';

  if (!state.cart.length) {
    cartList.innerHTML = '<li class="empty">Carrinho vazio.</li>';
  } else {
    state.cart.forEach(item => {
      const node = cartTemplate.content.cloneNode(true);
      node.querySelector('.title').textContent = item.name;
      node.querySelector('.meta').textContent = `${item.quantity}x ${formatCurrency(item.price)} = ${formatCurrency(
        item.price * item.quantity,
      )}`;
      node.querySelector('.remove').addEventListener('click', () => removeFromCart(item.id));
      cartList.appendChild(node);
    });
  }

  const subtotal = state.cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const discount = Math.min(100, Math.max(0, Number(discountInput.value) || 0));
  const total = subtotal * (1 - discount / 100);

  subtotalElement.textContent = formatCurrency(subtotal);
  totalElement.textContent = formatCurrency(total);
}

function renderSales() {
  salesList.innerHTML = '';

  if (!state.sales.length) {
    salesList.innerHTML = '<li class="empty">Sem vendas concluídas.</li>';
    return;
  }

  state.sales
    .slice()
    .reverse()
    .forEach((sale, index) => {
      const line = document.createElement('li');
      line.className = 'row';
      line.innerHTML = `<span class="title">Venda #${state.sales.length - index}</span>
        <span class="meta">${sale.items} item(ns) • ${formatCurrency(sale.total)} • ${sale.at}</span>`;
      salesList.appendChild(line);
    });
}

function addToCart(productId) {
  const product = state.products.find(p => p.id === productId);
  if (!product || product.stock <= 0) return;

  const existing = state.cart.find(item => item.id === product.id);
  if (existing) {
    existing.quantity += 1;
  } else {
    state.cart.push({ id: product.id, name: product.name, price: product.price, quantity: 1 });
  }

  product.stock -= 1;
  renderProducts();
  renderCart();
}

function removeFromCart(productId) {
  const index = state.cart.findIndex(item => item.id === productId);
  if (index === -1) return;

  const item = state.cart[index];
  item.quantity -= 1;

  const product = state.products.find(p => p.id === productId);
  if (product) product.stock += 1;

  if (item.quantity === 0) {
    state.cart.splice(index, 1);
  }

  renderProducts();
  renderCart();
}

productForm.addEventListener('submit', event => {
  event.preventDefault();

  const name = document.getElementById('name').value.trim();
  const price = Number(document.getElementById('price').value);
  const stock = Number(document.getElementById('stock').value);

  if (!name || price <= 0 || stock <= 0) {
    alert('Preencha os campos corretamente.');
    return;
  }

  state.products.push({ id: crypto.randomUUID(), name, price, stock });
  productForm.reset();
  document.getElementById('stock').value = '1';
  renderProducts();
});

discountInput.addEventListener('input', renderCart);

checkoutButton.addEventListener('click', () => {
  if (!state.cart.length) {
    alert('Adicione itens ao carrinho antes de finalizar.');
    return;
  }

  const subtotal = state.cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const discount = Math.min(100, Math.max(0, Number(discountInput.value) || 0));
  const total = subtotal * (1 - discount / 100);
  const items = state.cart.reduce((acc, item) => acc + item.quantity, 0);

  state.sales.push({
    items,
    total,
    at: new Date().toLocaleString('pt-BR'),
  });

  state.cart = [];
  discountInput.value = '0';
  renderCart();
  renderSales();
});

renderProducts();
renderCart();
renderSales();
