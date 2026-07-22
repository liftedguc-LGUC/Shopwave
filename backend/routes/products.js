const express = require('express');
const { readDB, writeDB, generateId } = require('../db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// Get all products (with optional search/filter)
router.get('/', (req, res) => {
  let products = readDB('products');
  const { search, storeId, category, minPrice, maxPrice } = req.query;

  if (storeId) products = products.filter(p => p.storeId === storeId);
  if (search) {
    const q = search.toLowerCase();
    products = products.filter(p => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
  }
  if (category) products = products.filter(p => p.category === category);
  if (minPrice) products = products.filter(p => p.price >= Number(minPrice));
  if (maxPrice) products = products.filter(p => p.price <= Number(maxPrice));

  res.json(products);
});

// Get single product
router.get('/:id', (req, res) => {
  const products = readDB('products');
  const product = products.find(p => p.id === req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
});

// Add product
router.post('/', authMiddleware, (req, res) => {
  const { name, description, price, category, stock, image } = req.body;
  if (!name || !price) return res.status(400).json({ message: 'Name and price required' });

  const stores = readDB('stores');
  const store = stores.find(s => s.ownerId === req.user.id);
  if (!store) return res.status(400).json({ message: 'Create a store first' });

  const products = readDB('products');
  const product = {
    id: generateId(), name, description: description || '', price: Number(price),
    category: category || 'General', stock: Number(stock) || 0, image: image || '',
    storeId: store.id, storeName: store.name, createdAt: new Date().toISOString()
  };
  products.push(product);
  writeDB('products', products);
  res.status(201).json(product);
});

// Update product
router.put('/:id', authMiddleware, (req, res) => {
  const stores = readDB('stores');
  const store = stores.find(s => s.ownerId === req.user.id);
  if (!store) return res.status(403).json({ message: 'Unauthorized' });

  const products = readDB('products');
  const idx = products.findIndex(p => p.id === req.params.id && p.storeId === store.id);
  if (idx === -1) return res.status(404).json({ message: 'Product not found' });

  products[idx] = { ...products[idx], ...req.body, id: products[idx].id, storeId: products[idx].storeId };
  if (req.body.price) products[idx].price = Number(req.body.price);
  if (req.body.stock) products[idx].stock = Number(req.body.stock);
  writeDB('products', products);
  res.json(products[idx]);
});

// Delete product
router.delete('/:id', authMiddleware, (req, res) => {
  const stores = readDB('stores');
  const store = stores.find(s => s.ownerId === req.user.id);
  if (!store) return res.status(403).json({ message: 'Unauthorized' });

  const products = readDB('products');
  const idx = products.findIndex(p => p.id === req.params.id && p.storeId === store.id);
  if (idx === -1) return res.status(404).json({ message: 'Product not found' });

  products.splice(idx, 1);
  writeDB('products', products);
  res.json({ message: 'Product deleted' });
});

module.exports = router;
