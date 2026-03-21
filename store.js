(function () {
  const searchInput = document.getElementById('searchInput');
  const categorySelect = document.getElementById('categorySelect');
  const sortSelect = document.getElementById('sortSelect');
  const resetFiltersBtn = document.getElementById('resetFiltersBtn');
  const featuredGrid = document.getElementById('featuredGrid');
  const catalogGrid = document.getElementById('catalogGrid');
  const categoryPills = document.getElementById('categoryPills');
  const resultsText = document.getElementById('resultsText');
  const emptyState = document.getElementById('emptyState');
  const modal = document.getElementById('productModal');
  const modalContent = document.getElementById('modalContent');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const storeNotice = document.getElementById('storeNotice');

  const state = {
    search: '',
    category: 'all',
    sort: 'featured',
    products: []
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
    storeNotice.textContent = message;
    storeNotice.classList.remove('hidden', 'success', 'error');
    storeNotice.classList.add(isError ? 'error' : 'success');
  }

  function sortProducts(products) {
    const sorted = [...products];

    switch (state.sort) {
      case 'price-asc': sorted.sort((a, b) => a.price - b.price); break;
      case 'price-desc': sorted.sort((a, b) => b.price - a.price); break;
      case 'name-asc': sorted.sort((a, b) => a.name.localeCompare(b.name)); break;
      case 'name-desc': sorted.sort((a, b) => b.name.localeCompare(a.name)); break;
      case 'newest': sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)); break;
      default:
        sorted.sort((a, b) => Number(b.featured) - Number(a.featured) || new Date(b.createdAt) - new Date(a.createdAt));
    }

    return sorted;
  }

  function filterProducts(products) {
    return sortProducts(products.filter((product) => {
      const haystack = [product.name, product.description, product.category, ...(product.tags || [])].join(' ').toLowerCase();
      const matchesSearch = haystack.includes(state.search.toLowerCase());
      const matchesCategory = state.category === 'all' || product.category === state.category;
      return matchesSearch && matchesCategory;
    }));
  }

  function getCategories(products) {
    return ['all', ...new Set(products.map((product) => product.category).filter(Boolean))];
  }

  function productCard(product) {
    return `
      <article class="card product-card" data-product-id="${product.id}">
        <div class="product-image-wrap">
          <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" />
        </div>
        <div class="product-body">
          <div class="product-meta">
            <span class="category-label">${escapeHtml(product.category)}</span>
            <div class="badge-row">
              ${product.featured ? '<span class="badge featured">Featured</span>' : ''}
              ${product.isNew ? '<span class="badge new">New</span>' : ''}
            </div>
          </div>
          <h4 class="product-title">${escapeHtml(product.name)}</h4>
          <p class="product-desc">${escapeHtml(product.description)}</p>
          <div class="product-price-row">
            <div>
              <span class="price">${currency(product.price)}</span>
              ${product.comparePrice ? `<span class="compare-price">${currency(product.comparePrice)}</span>` : ''}
            </div>
            <button class="secondary-btn" type="button">View</button>
          </div>
        </div>
      </article>
    `;
  }

  function renderStats(products) {
    document.getElementById('heroProductCount').textContent = products.length;
    document.getElementById('heroCategoryCount').textContent = new Set(products.map((p) => p.category)).size;
    document.getElementById('heroFeaturedCount').textContent = products.filter((p) => p.featured).length;
  }

  function renderCategories(products) {
    const categories = getCategories(products);
    if (!categories.includes(state.category)) state.category = 'all';

    categorySelect.innerHTML = categories
      .map((category) => `<option value="${escapeHtml(category)}">${category === 'all' ? 'All categories' : escapeHtml(category)}</option>`)
      .join('');

    categorySelect.value = state.category;

    categoryPills.innerHTML = categories.map((category) => `
      <button type="button" class="chip-btn ${state.category === category ? 'active' : ''}" data-category="${escapeHtml(category)}">
        ${category === 'all' ? 'All' : escapeHtml(category)}
      </button>
    `).join('');
  }

  function renderProducts() {
    const featuredProducts = state.products.filter((p) => p.featured).slice(0, 4);
    const filtered = filterProducts(state.products);

    renderStats(state.products);
    renderCategories(state.products);

    featuredGrid.innerHTML = featuredProducts.length
      ? featuredProducts.map(productCard).join('')
      : '<div class="empty-state"><h4>No featured products yet</h4><p>Mark a product as featured in the admin page.</p></div>';

    catalogGrid.innerHTML = filtered.map(productCard).join('');
    resultsText.textContent = `${filtered.length} result${filtered.length === 1 ? '' : 's'}`;
    emptyState.classList.toggle('hidden', filtered.length > 0);
  }

  function openProductModal(productId) {
    const product = state.products.find((item) => item.id === productId);
    if (!product) return;

    modalContent.innerHTML = `
      <div class="modal-layout">
        <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" />
        <div>
          <div class="badge-row">
            <span class="badge">${escapeHtml(product.category)}</span>
            ${product.featured ? '<span class="badge featured">Featured</span>' : ''}
            ${product.isNew ? '<span class="badge new">New arrival</span>' : ''}
          </div>
          <h3 style="margin: 16px 0 8px; font-size: 2rem;">${escapeHtml(product.name)}</h3>
          <div class="modal-meta">
            <div>
              <span class="price">${currency(product.price)}</span>
              ${product.comparePrice ? `<span class="compare-price">${currency(product.comparePrice)}</span>` : ''}
            </div>
            <span class="badge">${product.inventory} in stock</span>
          </div>
          <p class="product-desc" style="margin-top: 16px; min-height: unset;">${escapeHtml(product.description)}</p>
          <ul class="detail-list">
            ${(product.details || []).map((detail) => `<li>${escapeHtml(detail)}</li>`).join('')}
          </ul>
          <div class="pill-row" style="margin-top:18px;">
            ${(product.tags || []).map((tag) => `<span class="badge">#${escapeHtml(tag)}</span>`).join('')}
          </div>
        </div>
      </div>
    `;

    modal.classList.remove('hidden');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modal.classList.add('hidden');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  async function loadProducts() {
    try {
      state.products = await window.OneStoreAPI.listProducts({ activeOnly: true });
      renderProducts();
      showNotice('Store connected to Supabase.', false);
    } catch (error) {
      console.error(error);
      showNotice(error.message || 'Could not load products from Supabase.', true);
    }
  }

  searchInput.addEventListener('input', (event) => {
    state.search = event.target.value.trim();
    renderProducts();
  });

  categorySelect.addEventListener('change', (event) => {
    state.category = event.target.value;
    renderProducts();
  });

  sortSelect.addEventListener('change', (event) => {
    state.sort = event.target.value;
    renderProducts();
  });

  resetFiltersBtn.addEventListener('click', () => {
    state.search = '';
    state.category = 'all';
    state.sort = 'featured';
    searchInput.value = '';
    categorySelect.value = 'all';
    sortSelect.value = 'featured';
    renderProducts();
  });

  categoryPills.addEventListener('click', (event) => {
    const button = event.target.closest('[data-category]');
    if (!button) return;
    state.category = button.dataset.category;
    categorySelect.value = state.category;
    renderProducts();
  });

  document.addEventListener('click', (event) => {
    const card = event.target.closest('[data-product-id]');
    if (card) openProductModal(card.dataset.productId);
    if (event.target.matches('[data-close-modal="true"]')) closeModal();
  });

  closeModalBtn.addEventListener('click', closeModal);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeModal();
  });

  loadProducts();
  window.OneStoreAPI.subscribeToProducts(loadProducts);
})();
