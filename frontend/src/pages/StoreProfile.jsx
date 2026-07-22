import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'

export default function StoreProfile() {
  const { id } = useParams()
  const [store, setStore] = useState(null)
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      fetch(`/api/stores/${id}`).then(r => r.json()),
      fetch(`/api/products?storeId=${id}`).then(r => r.json())
    ]).then(([storeData, productsData]) => {
      setStore(storeData)
      setProducts(productsData)
      setLoading(false)
    })
  }, [id])

  if (loading) return <div className="loading">Loading store...</div>
  if (!store?.id) return <div className="container" style={{padding:40}}><div className="empty-state"><h3>Store not found</h3></div></div>

  return (
    <div className="container" style={{ padding: '32px 20px' }}>
      <div className="card" style={{ marginBottom: 32, display: 'flex', gap: 20, alignItems: 'center' }}>
        <div style={{ width: 64, height: 64, borderRadius: 16, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, flexShrink: 0 }}>🏪</div>
        <div>
          <h1 style={{ fontWeight: 700, fontSize: 24, marginBottom: 4 }}>{store.name}</h1>
          <p style={{ color: '#64748b', marginBottom: 6 }}>{store.description}</p>
          <span style={{ fontSize: 12, background: '#eef2ff', color: '#6366f1', padding: '3px 10px', borderRadius: 20, fontWeight: 600 }}>{store.category}</span>
        </div>
      </div>

      <h2 style={{ marginBottom: 20, fontWeight: 700 }}>Products ({products.length})</h2>
      {products.length === 0 ? (
        <div className="empty-state"><h3>No products yet</h3></div>
      ) : (
        <div className="grid-4">
          {products.map(p => (
            <Link key={p.id} to={`/products/${p.id}`} style={{ textDecoration: 'none' }}>
              <div className="card" style={{ cursor: 'pointer' }}>
                <div style={{ height: 120, background: '#f1f5f9', borderRadius: 8, marginBottom: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36 }}>
                  {p.image ? <img src={p.image} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 8 }} /> : '📦'}
                </div>
                <h4 style={{ fontWeight: 600, marginBottom: 4, fontSize: 14 }}>{p.name}</h4>
                <p style={{ fontWeight: 700, color: '#6366f1', fontSize: 16 }}>₹{p.price}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
