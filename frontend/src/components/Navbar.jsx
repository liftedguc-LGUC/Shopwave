import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

export default function Navbar() {
  const { user, logout, isOwner } = useAuth()
  const { count } = useCart()
  const navigate = useNavigate()

  const handleLogout = () => { logout(); navigate('/') }

  return (
    <nav style={{ background: '#fff', borderBottom: '1px solid #e2e8f0', position: 'sticky', top: 0, zIndex: 100, boxShadow: '0 1px 4px #0001' }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', height: 60, gap: 24 }}>
        <Link to="/" style={{ fontWeight: 800, fontSize: 20, color: '#6366f1', letterSpacing: -0.5 }}>🛍️ ShopHub</Link>

        <div style={{ display: 'flex', gap: 4, flex: 1 }}>
          <Link to="/stores" className="btn btn-ghost btn-sm">Stores</Link>
          <Link to="/products" className="btn btn-ghost btn-sm">Products</Link>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {user ? (
            <>
              {isOwner && <Link to="/dashboard" className="btn btn-ghost btn-sm">📊 Dashboard</Link>}
              <Link to="/orders" className="btn btn-ghost btn-sm">My Orders</Link>
              <Link to="/cart" className="btn btn-outline btn-sm">
                🛒 Cart {count > 0 && <span style={{ background: '#6366f1', color: '#fff', borderRadius: '50%', width: 18, height: 18, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700 }}>{count}</span>}
              </Link>
              <span style={{ fontSize: 13, color: '#64748b' }}>Hi, {user.name}</span>
              <button onClick={handleLogout} className="btn btn-ghost btn-sm">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
