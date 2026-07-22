import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'

export default function Cart() {
  const { cart, removeFromCart, updateQty, clearCart, total } = useCart()
  const { user, token } = useAuth()
  const navigate = useNavigate()
  const [address, setAddress] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleOrder = async () => {
    if (!user) return navigate('/login')
    if (!address) return setError('Please enter a shipping address')
    setLoading(true); setError('')
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ items: cart.map(i => ({ productId: i.productId, quantity: i.quantity })), shippingAddress: address })
      })
      const data = await res.json()
      if (!res.ok) return setError(data.message)
      clearCart()
      navigate('/orders')
    } catch { setError('Network error') } finally { setLoading(false) }
  }

  if (cart.length === 0) return (
    <div className="container" style={{ padding: '60px 20px', textAlign: 'center' }}>
      <div style={{ fontSize: 60, marginBottom: 16 }}>🛒</div>
      <h2 style={{ marginBottom: 8 }}>Your cart is empty</h2>
      <Link to="/products" className="btn btn-primary">Browse Products</Link>
    </div>
  )

  return (
    <div className="container" style={{ padding: '32px 20px' }}>
      <h1 style={{ fontWeight: 700, fontSize: 28, marginBottom: 28 }}>Shopping Cart</h1>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24, alignItems: 'start' }}>
        <div>
          {cart.map(item => (
            <div key={item.productId} className="card" style={{ display: 'flex', gap: 16, marginBottom: 12, alignItems: 'center' }}>
              <div style={{ width: 60, height: 60, background: '#f1f5f9', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, flexShrink: 0 }}>📦</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, marginBottom: 2 }}>{item.name}</div>
                <div style={{ fontSize: 12, color: '#94a3b8' }}>{item.storeName}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button className="btn btn-ghost btn-sm" onClick={() => updateQty(item.productId, item.quantity - 1)}>−</button>
                <span style={{ fontWeight: 700, minWidth: 20, textAlign: 'center' }}>{item.quantity}</span>
                <button className="btn btn-ghost btn-sm" onClick={() => updateQty(item.productId, item.quantity + 1)}>+</button>
              </div>
              <div style={{ fontWeight: 700, color: '#6366f1', minWidth: 80, textAlign: 'right' }}>₹{(item.price * item.quantity).toFixed(2)}</div>
              <button className="btn btn-danger btn-sm" onClick={() => removeFromCart(item.productId)}>✕</button>
            </div>
          ))}
        </div>

        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Order Summary</h3>
          {cart.map(item => (
            <div key={item.productId} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6, color: '#64748b' }}>
              <span>{item.name} × {item.quantity}</span>
              <span>₹{(item.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
          <div style={{ borderTop: '1px solid #e2e8f0', marginTop: 12, paddingTop: 12, display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 18 }}>
            <span>Total</span><span style={{ color: '#6366f1' }}>₹{total.toFixed(2)}</span>
          </div>
          <div className="form-group" style={{ marginTop: 16 }}>
            <label>Shipping Address</label>
            <textarea value={address} onChange={e => setAddress(e.target.value)} rows={3} placeholder="Enter your full address..." />
          </div>
          {error && <div className="error-msg">{error}</div>}
          <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '12px' }} onClick={handleOrder} disabled={loading}>
            {loading ? 'Placing Order...' : '✓ Place Order'}
          </button>
        </div>
      </div>
    </div>
  )
}
