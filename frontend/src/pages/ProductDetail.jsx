import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'

export default function ProductDetail() {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const { addToCart } = useCart()

  useEffect(() => {
    fetch(`/api/products/${id}`).then(r => r.json()).then(data => { setProduct(data); setLoading(false) })
  }, [id])

  const handleAdd = () => {
    addToCart(product, qty)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  if (loading) return <div className="loading">Loading...</div>
  if (!product?.id) return <div className="container" style={{padding:40}}><div className="empty-state"><h3>Product not found</h3></div></div>

  return (
    <div className="container" style={{ padding: '32px 20px' }}>
      <Link to="/products" style={{ fontSize: 13, color: '#6366f1', marginBottom: 20, display: 'inline-block' }}>← Back to Products</Link>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40 }}>
        <div style={{ height: 320, background: '#f1f5f9', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80 }}>
          {product.image ? <img src={product.image} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 16 }} /> : '📦'}
        </div>
        <div>
          <div style={{ fontSize: 12, color: '#6366f1', fontWeight: 600, marginBottom: 8 }}>{product.category}</div>
          <h1 style={{ fontWeight: 800, fontSize: 28, marginBottom: 8 }}>{product.name}</h1>
          <div style={{ fontSize: 13, color: '#94a3b8', marginBottom: 16 }}>by <Link to={`/stores/${product.storeId}`} style={{ color: '#6366f1' }}>{product.storeName}</Link></div>
          <div style={{ fontSize: 32, fontWeight: 800, color: '#6366f1', marginBottom: 16 }}>₹{product.price}</div>
          <p style={{ color: '#475569', lineHeight: 1.7, marginBottom: 20 }}>{product.description}</p>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 20 }}>
            <label style={{ fontSize: 13, fontWeight: 600 }}>Qty:</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button className="btn btn-ghost btn-sm" onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
              <span style={{ fontWeight: 700, minWidth: 24, textAlign: 'center' }}>{qty}</span>
              <button className="btn btn-ghost btn-sm" onClick={() => setQty(qty + 1)}>+</button>
            </div>
          </div>
          <button className="btn btn-primary" style={{ padding: '12px 28px', fontSize: 15 }} onClick={handleAdd}>
            {added ? '✓ Added to Cart!' : '🛒 Add to Cart'}
          </button>
          {product.stock > 0 && <div style={{ fontSize: 13, color: '#10b981', marginTop: 10 }}>✓ In Stock ({product.stock} units)</div>}
        </div>
      </div>
    </div>
  )
}
