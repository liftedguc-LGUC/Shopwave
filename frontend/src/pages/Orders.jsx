import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const { token } = useAuth()

  useEffect(() => {
    fetch('/api/orders/my', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json()).then(data => { setOrders(data); setLoading(false) })
  }, [])

  if (loading) return <div className="loading">Loading orders...</div>

  return (
    <div className="container" style={{ padding: '32px 20px' }}>
      <h1 style={{ fontWeight: 700, fontSize: 28, marginBottom: 28 }}>My Orders</h1>
      {orders.length === 0 ? (
        <div className="empty-state"><h3>No orders yet</h3><p>Browse products and place your first order!</p></div>
      ) : (
        orders.map(order => (
          <div key={order.id} className="card" style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div>
                <span style={{ fontWeight: 700, fontSize: 14 }}>Order #{order.id.slice(-6).toUpperCase()}</span>
                <span style={{ fontSize: 12, color: '#94a3b8', marginLeft: 10 }}>{new Date(order.createdAt).toLocaleDateString()}</span>
              </div>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <span className={`badge badge-${order.status}`}>{order.status}</span>
                <span style={{ fontWeight: 800, color: '#6366f1' }}>₹{order.total.toFixed(2)}</span>
              </div>
            </div>
            {order.items.map((item, i) => (
              <div key={i} style={{ fontSize: 13, color: '#475569', display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: i < order.items.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
                <span>{item.productName} × {item.quantity} <span style={{ color: '#94a3b8' }}>({item.storeName})</span></span>
                <span>₹{(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
            {order.shippingAddress && <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 10 }}>📍 {order.shippingAddress}</div>}
          </div>
        ))
      )}
    </div>
  )
}
