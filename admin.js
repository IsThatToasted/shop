const form = document.getElementById('productForm');
const tableBody = document.getElementById('productTableBody');
const clearFormBtn = document.getElementById('clearFormBtn');
const clearAllBtn = document.getElementById('clearAllBtn');
const seedBtn = document.getElementById('seedBtn');
const adminSearchInput = document.getElementById('adminSearchInput');
const formTitle = document.getElementById('formTitle');

const fields = {
  id: document.getElementById('productId'),
  name: document.getElementById('name'),
  category: document.getElementById('category'),
  price: document.getElementById('price'),
  comparePrice: document.getElementById('comparePrice'),
  image: document.getElementById('image'),
  tags: document.getElementById('tags'),
  inventory: document.getElementById('inventory'),
  status: document.getElementById('status'),
  featured: document.getElementById('featured'),
  isNew: document.getElementById('isNew'),
  description: document.getElementById('description'),
  details: document.getElementById('details')
};

let adminSearch = '';

function currency(value) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value || 0);
}

function resetForm() {
  form.reset();
  fields.id.value = '';
  formTitle.textContent = 'Add Product';
}

function hydrateForm(product) {
  fields.id.value = product.id;
  fields.name.value = product.name;
  fields.category.value = product.category;
  fields.price.value = product.price;
  fields.comparePrice.value = product.comparePrice || '';
  fields.image.value = product.image;
  fields.tags.value = (product.tags || []).join(', ');
  fields.inventory.value = product.inventory;
  fields.status.value = product.status;
  fields.featured.checked = Boolean(product.featured);
  fields.isNew.checked = Boolean(product.isNew);
  fields.description.value = product.description;
  fields.details.value = (product.details || []).join('\n');
  formTitle.textContent = 'Edit Product';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderStats(products) {
  document.getElementById('totalProducts').textContent = products.length;
  document.getElementById('activeProducts').textContent = products.filter((p) => p.status === 'active').length;
  document.getElementById('featuredProducts').textContent = products.filter((p) => p.featured).length;
}

function renderTable() {
  const products = getProducts();
  renderStats(products);

  const filtered = products.filter((product) => {
    const searchPool = [product.name, product.category, product.description, ...(product.tags || [])].join(' ').toLowerCase();
    return searchPool.includes(adminSearch.toLowerCase());
  }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  tableBody.innerHTML = filtered.map((product) => `
    <tr>
      <td>
        <div class="table-product">
          <img src="${product.image}" alt="${product.name}" />
          <div>
            <strong>${product.name}</strong>
            <div class="badge-row" style="margin-top: 6px;">
              ${product.featured ? '<span class="badge featured">Featured</span>' : ''}
              ${product.isNew ? '<span class="badge new">New</span>' : ''}
            </div>
          </div>
        </div>
      </td>
      <td>${product.category}</td>
      <td>${currency(product.price)}</td>
      <td><span class="status-pill ${product.status}">${product.status}</span></td>
      <td>${product.inventory}</td>
      <td>
        <div class="table-actions">
          <button type="button" class="inline-btn" data-edit-id="${product.id}">Edit</button>
          <button type="button" class="inline-btn delete" data-delete-id="${product.id}">Delete</button>
        </div>
      </td>
    </tr>
  `).join('');

  if (!filtered.length) {
    tableBody.innerHTML = '<tr><td colspan="6" style="text-align:center; color: var(--muted); padding: 28px;">No products found.</td></tr>';
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const products = getProducts();
  const payload = {
    id: fields.id.value || crypto.randomUUID(),
    name: fields.name.value.trim(),
    category: fields.category.value.trim(),
    price: Number(fields.price.value),
    comparePrice: Number(fields.comparePrice.value) || 0,
    image: fields.image.value.trim(),
    tags: fields.tags.value.split(',').map((tag) => tag.trim()).filter(Boolean),
    inventory: Number(fields.inventory.value),
    status: fields.status.value,
    featured: fields.featured.checked,
    isNew: fields.isNew.checked,
    description: fields.description.value.trim(),
    details: fields.details.value.split('\n').map((item) => item.trim()).filter(Boolean),
    createdAt: new Date().toISOString()
  };

  const index = products.findIndex((product) => product.id === payload.id);
  if (index >= 0) {
    payload.createdAt = products[index].createdAt;
    products[index] = payload;
  } else {
    products.push(payload);
  }

  saveProducts(products);
  resetForm();
  renderTable();
});

clearFormBtn.addEventListener('click', resetForm);
adminSearchInput.addEventListener('input', (event) => {
  adminSearch = event.target.value.trim();
  renderTable();
});

seedBtn.addEventListener('click', () => {
  restoreDemoData();
  resetForm();
  renderTable();
});

clearAllBtn.addEventListener('click', () => {
  if (!confirm('Delete all products from local storage?')) return;
  saveProducts([]);
  resetForm();
  renderTable();
});

tableBody.addEventListener('click', (event) => {
  const editId = event.target.getAttribute('data-edit-id');
  const deleteId = event.target.getAttribute('data-delete-id');
  const products = getProducts();

  if (editId) {
    const product = products.find((item) => item.id === editId);
    if (product) hydrateForm(product);
  }

  if (deleteId) {
    if (!confirm('Delete this product?')) return;
    saveProducts(products.filter((item) => item.id !== deleteId));
    renderTable();
  }
});

window.addEventListener('storage', renderTable);
resetForm();
renderTable();
