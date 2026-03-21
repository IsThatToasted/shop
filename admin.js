(function () {
  const loginForm = document.getElementById('loginForm');
  const authCard = document.getElementById('authCard');
  const adminPanel = document.getElementById('adminPanel');
  const signOutBtn = document.getElementById('signOutBtn');
  const adminNotice = document.getElementById('adminNotice');
  const form = document.getElementById('productForm');
  const tableBody = document.getElementById('productTableBody');
  const clearFormBtn = document.getElementById('clearFormBtn');
  const clearAllBtn = document.getElementById('clearAllBtn');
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

  const state = {
    session: null,
    products: [],
    adminSearch: ''
  };

  function currency(value) {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value || 0);
  }

  function escapeHtml(text = '') {
    return String(text)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');
  }

  function showNotice(message, isError = false) {
    adminNotice.textContent = message;
    adminNotice.classList.remove('hidden', 'success', 'error');
    adminNotice.classList.add(isError ? 'error' : 'success');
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
    const filtered = state.products.filter((product) => {
      const searchPool = [product.name, product.category, product.description, ...(product.tags || [])].join(' ').toLowerCase();
      return searchPool.includes(state.adminSearch.toLowerCase());
    }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    renderStats(state.products);

    tableBody.innerHTML = filtered.map((product) => `
      <tr>
        <td>
          <div class="table-product">
            <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" />
            <div>
              <strong>${escapeHtml(product.name)}</strong>
              <div class="badge-row" style="margin-top: 6px;">
                ${product.featured ? '<span class="badge featured">Featured</span>' : ''}
                ${product.isNew ? '<span class="badge new">New</span>' : ''}
              </div>
            </div>
          </div>
        </td>
        <td>${escapeHtml(product.category)}</td>
        <td>${currency(product.price)}</td>
        <td><span class="status-pill ${escapeHtml(product.status)}">${escapeHtml(product.status)}</span></td>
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
      tableBody.innerHTML = '<tr><td colspan="6"><div class="empty-state compact-empty"><h4>No products found</h4><p>Try a different search or add your first product.</p></div></td></tr>';
    }
  }

  async function loadProducts() {
    if (!state.session) return;
    try {
      state.products = await window.OneStoreAPI.listProducts();
      renderTable();
    } catch (error) {
      console.error(error);
      showNotice(error.message || 'Could not load products.', true);
    }
  }

  function setAuthedUI(session) {
    state.session = session;
    authCard.classList.toggle('hidden', Boolean(session));
    adminPanel.classList.toggle('hidden', !session);
    signOutBtn.classList.toggle('hidden', !session);

    if (session?.user?.email) {
      showNotice(`Signed in as ${session.user.email}`, false);
      loadProducts();
    } else {
      state.products = [];
      renderTable();
      showNotice('Please sign in to manage products.', false);
    }
  }

  loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;

    try {
      await window.OneStoreAPI.signIn(email, password);
      loginForm.reset();
    } catch (error) {
      console.error(error);
      showNotice(error.message || 'Sign in failed.', true);
    }
  });

  signOutBtn.addEventListener('click', async () => {
    try {
      await window.OneStoreAPI.signOut();
      resetForm();
    } catch (error) {
      console.error(error);
      showNotice(error.message || 'Could not sign out.', true);
    }
  });

  clearFormBtn.addEventListener('click', resetForm);

  adminSearchInput.addEventListener('input', (event) => {
    state.adminSearch = event.target.value.trim();
    renderTable();
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const payload = {
      id: fields.id.value || undefined,
      name: fields.name.value.trim(),
      category: fields.category.value.trim(),
      price: Number(fields.price.value),
      comparePrice: Number(fields.comparePrice.value || 0),
      image: fields.image.value.trim(),
      tags: fields.tags.value.split(',').map((tag) => tag.trim()).filter(Boolean),
      inventory: Number(fields.inventory.value),
      status: fields.status.value,
      featured: fields.featured.checked,
      isNew: fields.isNew.checked,
      description: fields.description.value.trim(),
      details: fields.details.value.split('\n').map((line) => line.trim()).filter(Boolean)
    };

    try {
      const saved = await window.OneStoreAPI.saveProduct(payload);
      resetForm();
      await loadProducts();
      showNotice(`${saved.name} saved successfully.`, false);
    } catch (error) {
      console.error(error);
      showNotice(error.message || 'Could not save product.', true);
    }
  });

  tableBody.addEventListener('click', async (event) => {
    const editId = event.target.getAttribute('data-edit-id');
    const deleteId = event.target.getAttribute('data-delete-id');

    if (editId) {
      const product = state.products.find((item) => item.id === editId);
      if (product) hydrateForm(product);
    }

    if (deleteId) {
      const product = state.products.find((item) => item.id === deleteId);
      if (!product) return;
      const confirmed = window.confirm(`Delete ${product.name}?`);
      if (!confirmed) return;

      try {
        await window.OneStoreAPI.deleteProduct(deleteId);
        if (fields.id.value === deleteId) resetForm();
        await loadProducts();
        showNotice(`${product.name} deleted.`, false);
      } catch (error) {
        console.error(error);
        showNotice(error.message || 'Could not delete product.', true);
      }
    }
  });

  clearAllBtn.addEventListener('click', async () => {
    if (!state.products.length) return;
    const confirmed = window.confirm('Delete all products? This cannot be undone.');
    if (!confirmed) return;

    try {
      await window.OneStoreAPI.deleteAllProducts();
      resetForm();
      await loadProducts();
      showNotice('All products deleted.', false);
    } catch (error) {
      console.error(error);
      showNotice(error.message || 'Could not delete all products.', true);
    }
  });

  window.OneStoreAPI.onAuthStateChange((session) => setAuthedUI(session));
  window.OneStoreAPI.getSession().then(setAuthedUI).catch((error) => {
    console.error(error);
    showNotice(error.message || 'Could not initialize admin session.', true);
  });
  window.OneStoreAPI.subscribeToProducts(loadProducts);
})();
