import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

export default function Stores() {
  const [stores, setStores] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/stores').then(r => r.json()).then(data => { setStores(data); setLoading(false) })
  }, [])

  if (loading) return <div className="loading">Loading stores...</div>

  return (
    <div className="container" style={{ padding: '32px 20px' }}>
      <h1 style={{ marginBottom: 8, fontWeight: 700, fontSize: 28 }}>All Stores</h1>
      <p style={{ color: '#64748b', marginBottom: 28 }}>{stores.length} store{stores.length !== 1 ? 's' : ''} available</p>

      {stores.length === 0 ? (
        <div className="empty-state"><h3>No stores yet</h3><p>Be the first to open a store!</p></div>
      ) : (
        <div className="grid-3">
          {stores.map(store => (
            <Link key={store.id} to={`/stores/${store.id}`} style={{ textDecoration: 'none' }}>
              <div className="card" style={{ cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px #0002' }}
                onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '' }}>
                <div style={{ width: 48, height: 48, borderRadius: 12, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, marginBottom: 14 }}>🏪</div>
                <h3 style={{ fontWeight: 700, marginBottom: 6 }}>{store.name}</h3>
                <p style={{ color: '#64748b', fontSize: 13, marginBottom: 10, lineHeight: 1.5 }}>{store.description || 'No description'}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 12, color: '#94a3b8' }}>{store.category}</span>
                  <span style={{ fontSize: 12, color: '#6366f1', fontWeight: 600 }}>View →</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
