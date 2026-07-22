import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'

export default function Products() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const { addToCart } = useCart()
  const [added, setAdded] = useState({})

  const fetchProducts = () => {
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    if (category) params.set('category', category)
    setLoading(true)
    fetch(`/api/products?${params}`).then(r => r.json()).then(data => { setProducts(data); setLoading(false) })
  }

  useEffect(() => { fetchProducts() }, [])

  const handleSearch = (e) => { e.preventDefault(); fetchProducts() }

  const handleAdd = (product) => {
    addToCart(product)
    setAdded(p => ({ ...p, [product.id]: true }))
    setTimeout(() => setAdded(p => ({ ...p, [product.id]: false })), 1500)
  }

  const categories = ['Electronics', 'Clothing', 'Food', 'Books', 'Home', 'Beauty', 'Sports', 'General']

  return (
    <div className="container" style={{ padding: '32px 20px' }}>
      <h1 style={{ marginBottom: 20, fontWeight: 700, fontSize: 28 }}>All Products</h1>

      <form onSubmit={handleSearch} style={{ display: 'flex', gap: 10, marginBottom: 28, flexWrap: 'wrap' }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products..." style={{ flex: 1, minWidth: 200, padding: '9px 14px', border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: 14, outline: 'none' }} />
        <select value={category} onChange={e => setCategory(e.target.value)} style={{ padding: '9px 14px', border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: 14, outline: 'none', background: '#fff' }}>
          <option value="">All Categories</option>
          {categories.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <button type="submit" className="btn btn-primary">Search</button>
        {(search || category) && <button type="button" className="btn btn-ghost" onClick={() => { setSearch(''); setCategory(''); setTimeout(fetchProducts, 0) }}>Clear</button>}
      </form>

      {loading ? <div className="loading">Loading...</div> : products.length === 0 ? (
        <div className="empty-state"><h3>No products found</h3><p>Try a different search term</p></div>
      ) : (
        <div className="grid-4">
          {products.map(p => (
            <div key={p.id} className="card" style={{ display: 'flex', flexDirection: 'column' }}>
              <Link to={`/products/${p.id}`}>
                <div style={{ height: 140, background: '#f1f5f9', borderRadius: 8, marginBottom: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40 }}>
                  {p.image ? <img src={p.image} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 8 }} /> : '📦'}
                </div>
              </Link>
              <Link to={`/products/${p.id}`} style={{ fontWeight: 600, fontSize: 14, marginBottom: 4, color: '#1e293b' }}>{p.name}</Link>
              <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 4 }}>by {p.storeName}</div>
              <div style={{ fontWeight: 700, color: '#6366f1', fontSize: 17, marginBottom: 12 }}>₹{p.price}</div>
              <button className={`btn btn-sm ${added[p.id] ? 'btn-ghost' : 'btn-outline'}`} style={{ marginTop: 'auto', justifyContent: 'center' }} onClick={() => handleAdd(p)}>
                {added[p.id] ? '✓ Added' : '+ Add to Cart'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
