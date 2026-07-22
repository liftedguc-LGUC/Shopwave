const express = require('express');
const { readDB, writeDB, generateId } = require('../db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// Place order
router.post('/', authMiddleware, (req, res) => {
  const { items, shippingAddress } = req.body;
  if (!items || !items.length) return res.status(400).json({ message: 'No items in order' });

  const products = readDB('products');
  let total = 0;
  const orderItems = items.map(item => {
    const product = products.find(p => p.id === item.productId);
    if (!product) throw new Error(`Product ${item.productId} not found`);
    total += product.price * item.quantity;
    return { productId: product.id, productName: product.name, price: product.price, quantity: item.quantity, storeId: product.storeId, storeName: product.storeName };
  });

  const order = {
    id: generateId(), customerId: req.user.id, customerName: req.user.name,
    items: orderItems, total, shippingAddress: shippingAddress || '',
    status: 'pending', createdAt: new Date().toISOString()
  };

  const orders = readDB('orders');
  orders.push(order);
  writeDB('orders', orders);
  res.status(201).json(order);
});

// Customer order history
router.get('/my', authMiddleware, (req, res) => {
  const orders = readDB('orders');
  const myOrders = orders.filter(o => o.customerId === req.user.id);
  res.json(myOrders.reverse());
});

// Store owner: get orders for their store
router.get('/store', authMiddleware, (req, res) => {
  const stores = readDB('stores');
  const store = stores.find(s => s.ownerId === req.user.id);
  if (!store) return res.status(404).json({ message: 'No store found' });

  const orders = readDB('orders');
  const storeOrders = orders.filter(o => o.items.some(i => i.storeId === store.id));
  res.json(storeOrders.reverse());
});

// Update order status (store owner)
router.put('/:id/status', authMiddleware, (req, res) => {
  const { status } = req.body;
  const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
  if (!validStatuses.includes(status)) return res.status(400).json({ message: 'Invalid status' });

  const orders = readDB('orders');
  const idx = orders.findIndex(o => o.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Order not found' });

  orders[idx].status = status;
  orders[idx].updatedAt = new Date().toISOString();
  writeDB('orders', orders);
  res.json(orders[idx]);
});

// Dashboard stats
router.get('/stats/dashboard', authMiddleware, (req, res) => {
  const stores = readDB('stores');
  const store = stores.find(s => s.ownerId === req.user.id);
  if (!store) return res.status(404).json({ message: 'No store found' });

  const products = readDB('products');
  const orders = readDB('orders');

  const storeProducts = products.filter(p => p.storeId === store.id);
  const storeOrders = orders.filter(o => o.items.some(i => i.storeId === store.id));
  const revenue = storeOrders.filter(o => o.status !== 'cancelled').reduce((sum, o) => {
    return sum + o.items.filter(i => i.storeId === store.id).reduce((s, i) => s + i.price * i.quantity, 0);
  }, 0);

  res.json({
    productCount: storeProducts.length,
    orderCount: storeOrders.length,
    revenue: revenue.toFixed(2),
    pendingOrders: storeOrders.filter(o => o.status === 'pending').length,
    recentOrders: storeOrders.slice(-5).reverse()
  });
});

module.exports = router;
