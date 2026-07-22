import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Dashboard() {
  const { token } = useAuth()
  const navigate = useNavigate()
  const [store, setStore] = useState(null)
  const [stats, setStats] = useState(null)
  const [orders, setOrders] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')

  // Store form
  const [storeForm, setStoreForm] = useState({ name: '', description: '', category: 'General' })
  const [storeMsg, setStoreMsg] = useState('')

  // Product form
  const [prodForm, setProdForm] = useState({ name: '', description: '', price: '', category: 'General', stock: '', image: '' })
  const [editingProd, setEditingProd] = useState(null)
  const [prodMsg, setProdMsg] = useState('')

  const fetchAll = async () => {
    try {
      const [storeRes, statsRes, ordersRes] = await Promise.all([
        fetch('/api/stores/owner/mine', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/orders/stats/dashboard', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/orders/store', { headers: { Authorization: `Bearer ${token}` } })
      ])
      if (storeRes.ok) {
        const s = await storeRes.json()
        setStore(s)
        const prodsRes = await fetch(`/api/products?storeId=${s.id}`)
        setProducts(await prodsRes.json())
      }
      if (statsRes.ok) setStats(await statsRes.json())
      if (ordersRes.ok) setOrders(await ordersRes.json())
    } catch {}
    setLoading(false)
  }

  useEffect(() => { fetchAll() }, [])

  const createStore = async (e) => {
    e.preventDefault(); setStoreMsg('')
    const res = await fetch('/api/stores', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(storeForm) })
    const data = await res.json()
    if (res.ok) { setStore(data); setStoreMsg('Store created!'); fetchAll() }
    else setStoreMsg(data.message)
  }

  const saveProduct = async (e) => {
    e.preventDefault(); setProdMsg('')
    const method = editingProd ? 'PUT' : 'POST'
    const url = editingProd ? `/api/products/${editingProd}` : '/api/products'
    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(prodForm) })
    const data = await res.json()
    if (res.ok) {
      setProdMsg(editingProd ? 'Product updated!' : 'Product added!')
      setEditingProd(null)
      setProdForm({ name: '', description: '', price: '', category: 'General', stock: '', image: '' })
      fetchAll()
    } else setProdMsg(data.message)
  }

  const deleteProduct = async (id) => {
    if (!confirm('Delete this product?')) return
    await fetch(`/api/products/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } })
    fetchAll()
  }

  const updateStatus = async (orderId, status) => {
    await fetch(`/api/orders/${orderId}/status`, { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ status }) })
    fetchAll()
  }

  if (loading) return <div className="loading">Loading dashboard...</div>

  const categories = ['Electronics', 'Clothing', 'Food', 'Books', 'Home', 'Beauty', 'Sports', 'General']

  return (
    <div style={{ display: 'flex', minHeight: '80vh' }}>
      {/* Sidebar */}
      <div style={{ width: 220, background: '#fff', borderRight: '1px solid #e2e8f0', padding: '24px 0', flexShrink: 0 }}>
        <div style={{ padding: '0 20px 20px', borderBottom: '1px solid #f1f5f9', marginBottom: 8 }}>
          <div style={{ fontWeight: 800, fontSize: 14, color: '#6366f1' }}>📊 Owner Dashboard</div>
          {store && <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>{store.name}</div>}
        </div>
        {[
          { key: 'overview', label: '🏠 Overview' },
          { key: 'store', label: '🏪 My Store' },
          { key: 'products', label: '📦 Products' },
          { key: 'orders', label: '📋 Orders' },
        ].map(item => (
          <button key={item.key} onClick={() => setActiveTab(item.key)}
            style={{ width: '100%', textAlign: 'left', padding: '10px 20px', border: 'none', background: activeTab === item.key ? '#eef2ff' : 'transparent', color: activeTab === item.key ? '#6366f1' : '#475569', fontWeight: activeTab === item.key ? 700 : 500, fontSize: 14, cursor: 'pointer' }}>
            {item.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ flex: 1, padding: 28, overflowY: 'auto' }}>

        {/* Overview */}
        {activeTab === 'overview' && (
          <div>
            <h2 style={{ fontWeight: 700, marginBottom: 24 }}>Overview</h2>
            {!store ? (
              <div className="card" style={{ textAlign: 'center', padding: 40 }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>🏪</div>
                <h3 style={{ marginBottom: 8 }}>Set up your store first</h3>
                <button className="btn btn-primary" onClick={() => setActiveTab('store')}>Create Store</button>
              </div>
            ) : (
              <>
                <div className="grid-4" style={{ marginBottom: 28 }}>
                  {[
                    { label: 'Products', value: stats?.productCount || 0, icon: '📦', color: '#6366f1' },
                    { label: 'Total Orders', value: stats?.orderCount || 0, icon: '📋', color: '#0ea5e9' },
                    { label: 'Revenue', value: `₹${stats?.revenue || '0.00'}`, icon: '💰', color: '#10b981' },
                    { label: 'Pending Orders', value: stats?.pendingOrders || 0, icon: '⏳', color: '#f59e0b' },
                  ].map(s => (
                    <div key={s.label} className="card" style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 28, marginBottom: 8 }}>{s.icon}</div>
                      <div style={{ fontSize: 26, fontWeight: 800, color: s.color }}>{s.value}</div>
                      <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 4 }}>{s.label}</div>
                    </div>
                  ))}
                </div>

                {stats?.recentOrders?.length > 0 && (
                  <div className="card">
                    <h3 style={{ marginBottom: 16, fontWeight: 700 }}>Recent Orders</h3>
                    {stats.recentOrders.map(o => (
                      <div key={o.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f1f5f9', fontSize: 13 }}>
                        <span style={{ fontWeight: 600 }}>#{o.id.slice(-6).toUpperCase()}</span>
                        <span style={{ color: '#64748b' }}>{o.customerName}</span>
                        <span className={`badge badge-${o.status}`}>{o.status}</span>
                        <span style={{ fontWeight: 700, color: '#6366f1' }}>₹{o.total.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* Store */}
        {activeTab === 'store' && (
          <div>
            <h2 style={{ fontWeight: 700, marginBottom: 24 }}>{store ? 'My Store' : 'Create Store'}</h2>
            {storeMsg && <div className={storeMsg.includes('!') ? 'success-msg' : 'error-msg'}>{storeMsg}</div>}
            {!store ? (
              <div className="card" style={{ maxWidth: 500 }}>
                <form onSubmit={createStore}>
                  <div className="form-group"><label>Store Name</label><input value={storeForm.name} onChange={e => setStoreForm(p => ({...p, name: e.target.value}))} required /></div>
                  <div className="form-group"><label>Description</label><textarea value={storeForm.description} onChange={e => setStoreForm(p => ({...p, description: e.target.value}))} /></div>
                  <div className="form-group"><label>Category</label>
                    <select value={storeForm.category} onChange={e => setStoreForm(p => ({...p, category: e.target.value}))}>
                      {categories.map(c => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <button type="submit" className="btn btn-primary">Create Store</button>
                </form>
              </div>
            ) : (
              <div className="card" style={{ maxWidth: 500 }}>
                <form onSubmit={async (e) => {
                  e.preventDefault()
                  const res = await fetch(`/api/stores/${store.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(store) })
                  if (res.ok) setStoreMsg('Store updated!')
                }}>
                  <div className="form-group"><label>Store Name</label><input value={store.name} onChange={e => setStore(p => ({...p, name: e.target.value}))} /></div>
                  <div className="form-group"><label>Description</label><textarea value={store.description} onChange={e => setStore(p => ({...p, description: e.target.value}))} /></div>
                  <div className="form-group"><label>Category</label>
                    <select value={store.category} onChange={e => setStore(p => ({...p, category: e.target.value}))}>
                      {categories.map(c => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <button type="submit" className="btn btn-primary">Save Changes</button>
                </form>
              </div>
            )}
          </div>
        )}

        {/* Products */}
        {activeTab === 'products' && (
          <div>
            <h2 style={{ fontWeight: 700, marginBottom: 24 }}>{editingProd ? 'Edit Product' : 'Add Product'}</h2>
            {!store ? <div className="error-msg">Create a store first</div> : (
              <>
                {prodMsg && <div className={prodMsg.includes('!') ? 'success-msg' : 'error-msg'}>{prodMsg}</div>}
                <div className="card" style={{ maxWidth: 560, marginBottom: 32 }}>
                  <form onSubmit={saveProduct}>
                    <div className="grid-2">
                      <div className="form-group"><label>Product Name</label><input value={prodForm.name} onChange={e => setProdForm(p => ({...p, name: e.target.value}))} required /></div>
                      <div className="form-group"><label>Price (₹)</label><input type="number" value={prodForm.price} onChange={e => setProdForm(p => ({...p, price: e.target.value}))} required min="0" step="0.01" /></div>
                    </div>
                    <div className="form-group"><label>Description</label><textarea value={prodForm.description} onChange={e => setProdForm(p => ({...p, description: e.target.value}))} /></div>
                    <div className="grid-2">
                      <div className="form-group"><label>Category</label>
                        <select value={prodForm.category} onChange={e => setProdForm(p => ({...p, category: e.target.value}))}>
                          {categories.map(c => <option key={c}>{c}</option>)}
                        </select>
                      </div>
                      <div className="form-group"><label>Stock</label><input type="number" value={prodForm.stock} onChange={e => setProdForm(p => ({...p, stock: e.target.value}))} min="0" /></div>
                    </div>
                    <div className="form-group"><label>Image URL (optional)</label><input value={prodForm.image} onChange={e => setProdForm(p => ({...p, image: e.target.value}))} placeholder="https://..." /></div>
                    <div style={{ display: 'flex', gap: 10 }}>
                      <button type="submit" className="btn btn-primary">{editingProd ? 'Update Product' : 'Add Product'}</button>
                      {editingProd && <button type="button" className="btn btn-ghost" onClick={() => { setEditingProd(null); setProdForm({ name: '', description: '', price: '', category: 'General', stock: '', image: '' }) }}>Cancel</button>}
                    </div>
                  </form>
                </div>

                <h3 style={{ fontWeight: 700, marginBottom: 16 }}>My Products ({products.length})</h3>
                {products.length === 0 ? <div className="empty-state"><h3>No products yet</h3></div> : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {products.map(p => (
                      <div key={p.id} className="card" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                        <div style={{ width: 48, height: 48, background: '#f1f5f9', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, flexShrink: 0 }}>
                          {p.image ? <img src={p.image} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 8 }} /> : '📦'}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 600, fontSize: 14 }}>{p.name}</div>
                          <div style={{ fontSize: 12, color: '#94a3b8' }}>{p.category} · Stock: {p.stock}</div>
                        </div>
                        <div style={{ fontWeight: 700, color: '#6366f1' }}>₹{p.price}</div>
                        <button className="btn btn-ghost btn-sm" onClick={() => { setEditingProd(p.id); setProdForm({ name: p.name, description: p.description, price: p.price, category: p.category, stock: p.stock, image: p.image || '' }); window.scrollTo(0,0) }}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => deleteProduct(p.id)}>Delete</button>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* Orders */}
        {activeTab === 'orders' && (
          <div>
            <h2 style={{ fontWeight: 700, marginBottom: 24 }}>Store Orders</h2>
            {orders.length === 0 ? (
              <div className="empty-state"><h3>No orders yet</h3></div>
            ) : (
              orders.map(order => (
                <div key={order.id} className="card" style={{ marginBottom: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <div>
                      <span style={{ fontWeight: 700 }}>#{order.id.slice(-6).toUpperCase()}</span>
                      <span style={{ fontSize: 12, color: '#94a3b8', marginLeft: 8 }}>{new Date(order.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <select value={order.status} onChange={e => updateStatus(order.id, e.target.value)}
                        style={{ padding: '5px 10px', borderRadius: 8, border: '1.5px solid #e2e8f0', fontSize: 13, background: '#fff', cursor: 'pointer' }}>
                        {['pending','processing','shipped','delivered','cancelled'].map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <span style={{ fontWeight: 700, color: '#6366f1' }}>₹{order.total.toFixed(2)}</span>
                    </div>
                  </div>
                  <div style={{ fontSize: 13, color: '#475569', marginBottom: 4 }}>Customer: <strong>{order.customerName}</strong></div>
                  {order.items.filter(i => i.storeId === store?.id).map((item, idx) => (
                    <div key={idx} style={{ fontSize: 13, color: '#64748b', padding: '3px 0' }}>
                      · {item.productName} × {item.quantity} — ₹{(item.price * item.quantity).toFixed(2)}
                    </div>
                  ))}
                  {order.shippingAddress && <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 6 }}>📍 {order.shippingAddress}</div>}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  )
}
