const STORAGE_KEY = 'oneStoreProducts';

const demoProducts = [
  {
    id: crypto.randomUUID(),
    name: 'Aero Wireless Headphones',
    category: 'Audio',
    price: 129.99,
    comparePrice: 159.99,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=80',
    tags: ['wireless', 'music', 'travel'],
    inventory: 48,
    status: 'active',
    featured: true,
    isNew: true,
    description: 'Premium over-ear headphones with rich sound, long battery life, and modern comfort.',
    details: ['40-hour battery life', 'USB-C fast charging', 'Active noise cancellation'],
    createdAt: '2026-03-01T10:00:00.000Z'
  },
  {
    id: crypto.randomUUID(),
    name: 'Terra Daily Backpack',
    category: 'Bags',
    price: 74.00,
    comparePrice: 89.00,
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=80',
    tags: ['backpack', 'travel', 'minimal'],
    inventory: 24,
    status: 'active',
    featured: true,
    isNew: false,
    description: 'A clean everyday carry backpack with laptop sleeve, hidden pockets, and durable materials.',
    details: ['15-inch laptop sleeve', 'Water-resistant shell', '22L capacity'],
    createdAt: '2026-02-25T10:00:00.000Z'
  },
  {
    id: crypto.randomUUID(),
    name: 'Stone Ceramic Mug Set',
    category: 'Home',
    price: 36.50,
    comparePrice: 0,
    image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcf93a?auto=format&fit=crop&w=1200&q=80',
    tags: ['kitchen', 'ceramic', 'gift'],
    inventory: 65,
    status: 'active',
    featured: false,
    isNew: true,
    description: 'Minimal stoneware mugs designed for everyday coffee rituals and thoughtful gifting.',
    details: ['Set of 2 mugs', 'Dishwasher safe', 'Hand-finished texture'],
    createdAt: '2026-03-10T10:00:00.000Z'
  },
  {
    id: crypto.randomUUID(),
    name: 'Luma Desk Lamp',
    category: 'Office',
    price: 58.00,
    comparePrice: 72.00,
    image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1200&q=80',
    tags: ['desk', 'lighting', 'office'],
    inventory: 18,
    status: 'active',
    featured: true,
    isNew: false,
    description: 'A sleek adjustable desk lamp that adds warm, focused light to any workspace.',
    details: ['Three brightness levels', 'Touch control', 'Energy-efficient LED'],
    createdAt: '2026-01-18T10:00:00.000Z'
  },
  {
    id: crypto.randomUUID(),
    name: 'Core Training Bottle',
    category: 'Fitness',
    price: 22.99,
    comparePrice: 28.99,
    image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=1200&q=80',
    tags: ['fitness', 'hydration', 'gym'],
    inventory: 102,
    status: 'active',
    featured: false,
    isNew: false,
    description: 'Double-wall insulated bottle built for workouts, travel, and all-day hydration.',
    details: ['24oz capacity', 'Vacuum insulated', 'Leak-proof lid'],
    createdAt: '2025-12-12T10:00:00.000Z'
  },
  {
    id: crypto.randomUUID(),
    name: 'Nord Knit Throw',
    category: 'Home',
    price: 64.99,
    comparePrice: 84.99,
    image: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80',
    tags: ['home', 'cozy', 'decor'],
    inventory: 8,
    status: 'draft',
    featured: false,
    isNew: false,
    description: 'Soft textured throw blanket that adds warmth and style to beds, sofas, and reading corners.',
    details: ['Soft knit finish', 'Machine washable', 'Gift-ready packaging'],
    createdAt: '2025-11-20T10:00:00.000Z'
  }
];

function getProducts() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(demoProducts));
    return demoProducts;
  }

  try {
    return JSON.parse(saved);
  } catch (error) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(demoProducts));
    return demoProducts;
  }
}

function saveProducts(products) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
}

function restoreDemoData() {
  saveProducts(demoProducts);
}
