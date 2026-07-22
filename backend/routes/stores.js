const express = require('express');
const { readDB, writeDB, generateId } = require('../db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// Get all stores (public)
router.get('/', (req, res) => {
  const stores = readDB('stores');
  res.json(stores);
});

// Get single store
router.get('/:id', (req, res) => {
  const stores = readDB('stores');
  const store = stores.find(s => s.id === req.params.id);
  if (!store) return res.status(404).json({ message: 'Store not found' });
  res.json(store);
});

// Create store (owner)
router.post('/', authMiddleware, (req, res) => {
  const { name, description, category } = req.body;
  if (!name) return res.status(400).json({ message: 'Store name required' });

  const stores = readDB('stores');
  if (stores.find(s => s.ownerId === req.user.id)) {
    return res.status(400).json({ message: 'You already have a store' });
  }

  const store = {
    id: generateId(), name, description: description || '', category: category || 'General',
    ownerId: req.user.id, ownerName: req.user.name, createdAt: new Date().toISOString()
  };
  stores.push(store);
  writeDB('stores', stores);
  res.status(201).json(store);
});

// Update store
router.put('/:id', authMiddleware, (req, res) => {
  const stores = readDB('stores');
  const idx = stores.findIndex(s => s.id === req.params.id && s.ownerId === req.user.id);
  if (idx === -1) return res.status(404).json({ message: 'Store not found or unauthorized' });

  stores[idx] = { ...stores[idx], ...req.body, id: stores[idx].id, ownerId: stores[idx].ownerId };
  writeDB('stores', stores);
  res.json(stores[idx]);
});

// Get my store
router.get('/owner/mine', authMiddleware, (req, res) => {
  const stores = readDB('stores');
  const store = stores.find(s => s.ownerId === req.user.id);
  if (!store) return res.status(404).json({ message: 'No store found' });
  res.json(store);
});

module.exports = router;
