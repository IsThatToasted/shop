(function () {
  const config = window.APP_CONFIG || {};

  function normalizeArray(value) {
    if (Array.isArray(value)) return value.filter(Boolean);
    if (typeof value === 'string') {
      return value.split(',').map((item) => item.trim()).filter(Boolean);
    }
    return [];
  }

  function mapProduct(product) {
    return {
      id: product.id,
      name: product.name || '',
      category: product.category || '',
      price: Number(product.price || 0),
      comparePrice: Number(product.compare_price || 0),
      image: product.image || '',
      tags: normalizeArray(product.tags),
      inventory: Number(product.inventory || 0),
      status: product.status || 'draft',
      featured: Boolean(product.featured),
      isNew: Boolean(product.is_new),
      description: product.description || '',
      details: normalizeArray(product.details),
      createdAt: product.created_at,
      updatedAt: product.updated_at
    };
  }

  function toRowPayload(product) {
    return {
      name: product.name,
      category: product.category,
      price: Number(product.price || 0),
      compare_price: Number(product.comparePrice || 0),
      image: product.image,
      tags: normalizeArray(product.tags),
      inventory: Number(product.inventory || 0),
      status: product.status || 'draft',
      featured: Boolean(product.featured),
      is_new: Boolean(product.isNew),
      description: product.description,
      details: normalizeArray(product.details)
    };
  }

  function validateConfig() {
    const missing = [];
    if (!config.supabaseUrl) missing.push('supabaseUrl');
    if (!config.supabaseAnonKey) missing.push('supabaseAnonKey');
    if (!window.supabase || typeof window.supabase.createClient !== 'function') {
      missing.push('Supabase CDN script');
    }
    if (missing.length) {
      throw new Error('Missing configuration: ' + missing.join(', ') + '. Copy config.example.js to config.js and fill in your Supabase values.');
    }
  }

  function createClient() {
    validateConfig();
    if (!window.__oneStoreSupabase) {
      window.__oneStoreSupabase = window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true
        }
      });
    }
    return window.__oneStoreSupabase;
  }

  async function listProducts(options = {}) {
    const client = createClient();
    let query = client.from('products').select('*');

    if (options.activeOnly) query = query.eq('status', 'active');
    query = query.order('featured', { ascending: false }).order('created_at', { ascending: false });

    const { data, error } = await query;
    if (error) throw error;
    return (data || []).map(mapProduct);
  }

  async function getProduct(productId) {
    const client = createClient();
    const { data, error } = await client.from('products').select('*').eq('id', productId).single();
    if (error) throw error;
    return mapProduct(data);
  }

  async function saveProduct(product) {
    const client = createClient();
    const payload = toRowPayload(product);

    if (product.id) {
      const { data, error } = await client
        .from('products')
        .update(payload)
        .eq('id', product.id)
        .select('*')
        .single();
      if (error) throw error;
      return mapProduct(data);
    }

    const { data, error } = await client
      .from('products')
      .insert(payload)
      .select('*')
      .single();
    if (error) throw error;
    return mapProduct(data);
  }

  async function deleteProduct(productId) {
    const client = createClient();
    const { error } = await client.from('products').delete().eq('id', productId);
    if (error) throw error;
  }

  async function deleteAllProducts() {
    const client = createClient();
    const { error } = await client.from('products').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    if (error) throw error;
  }

  async function signIn(email, password) {
    const client = createClient();
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  }

  async function signOut() {
    const client = createClient();
    const { error } = await client.auth.signOut();
    if (error) throw error;
  }

  async function getSession() {
    const client = createClient();
    const { data, error } = await client.auth.getSession();
    if (error) throw error;
    return data.session;
  }

  function onAuthStateChange(callback) {
    const client = createClient();
    return client.auth.onAuthStateChange((_event, session) => callback(session));
  }

  function subscribeToProducts(callback) {
    const client = createClient();
    const channel = client
      .channel('products-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, callback)
      .subscribe();

    return () => {
      client.removeChannel(channel);
    };
  }

  window.OneStoreAPI = {
    config,
    createClient,
    listProducts,
    getProduct,
    saveProduct,
    deleteProduct,
    deleteAllProducts,
    signIn,
    signOut,
    getSession,
    onAuthStateChange,
    subscribeToProducts
  };
})();
