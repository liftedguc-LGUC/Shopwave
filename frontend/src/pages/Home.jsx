import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Home() {
  const { user } = useAuth()
  return (
    <div>
      <div style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: '#fff', padding: '80px 20px', textAlign: 'center' }}>
        <h1 style={{ fontSize: 'clamp(28px,5vw,52px)', fontWeight: 800, marginBottom: 16, letterSpacing: -1 }}>Multi-Store E-Commerce</h1>
        <p style={{ fontSize: 18, opacity: 0.9, marginBottom: 32, maxWidth: 500, margin: '0 auto 32px' }}>Browse products from multiple stores, or open your own store today.</p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/products" className="btn" style={{ background: '#fff', color: '#6366f1', fontSize: 15, padding: '12px 28px' }}>Browse Products</Link>
          {!user && <Link to="/register" className="btn" style={{ background: 'transparent', border: '2px solid #fff', color: '#fff', fontSize: 15, padding: '12px 28px' }}>Open a Store</Link>}
        </div>
      </div>

      <div className="container" style={{ padding: '60px 20px' }}>
        <h2 style={{ textAlign: 'center', marginBottom: 40, fontSize: 28, fontWeight: 700 }}>How It Works</h2>
        <div className="grid-3">
          {[
            { icon: '🏪', title: 'Create Your Store', desc: 'Register as a store owner and set up your store profile in minutes.' },
            { icon: '📦', title: 'Add Products', desc: 'List your products with images, descriptions, and pricing.' },
            { icon: '💰', title: 'Start Selling', desc: 'Customers discover and order from your store. Manage orders from your dashboard.' },
          ].map(item => (
            <div key={item.title} className="card" style={{ textAlign: 'center', padding: 32 }}>
              <div style={{ fontSize: 40, marginBottom: 16 }}>{item.icon}</div>
              <h3 style={{ marginBottom: 10, fontSize: 18 }}>{item.title}</h3>
              <p style={{ color: '#64748b', lineHeight: 1.6, fontSize: 14 }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
