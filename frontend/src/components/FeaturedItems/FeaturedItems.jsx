import React, { useContext } from 'react'
import './FeaturedItems.css'
import { StoreContext } from '../../context/StoreContext'
import { Award } from 'lucide-react'
import { formatBirr } from '../../config'
import { useToast } from '../Toast/Toast'

const FeaturedItems = () => {
  const { food_list, addToCart, cartItems, ratings } = useContext(StoreContext)
  const { show } = useToast()

  // Pick top 3 highest rated items, fallback to first 3
  const featured = food_list.length > 0
    ? [...food_list]
        .sort((a, b) => {
          const ra = ratings?.[a._id]?.avg || 0
          const rb = ratings?.[b._id]?.avg || 0
          return rb - ra
        })
        .slice(0, 3)
    : []

  if (featured.length === 0) return null

  return (
    <section className="featured-section">
      <div className="featured-header">
        <span className="featured-eyebrow">
          <Award size={14} style={{display:'inline',marginRight:6}} />
          Chef's Picks
        </span>
        <h2>Most Loved Dishes</h2>
        <p>Our top-rated items ordered again and again by happy customers</p>
      </div>

      <div className="featured-grid">
        {featured.map((item, i) => {
          const r = ratings?.[item._id]
          const inCart = cartItems[item._id] > 0
          return (
            <div key={item._id} className={`featured-card ${i === 0 ? 'featured-card--hero' : ''}`}>
              {i === 0 && <div className="featured-badge">🏆 #1 Best Seller</div>}
              <div className="featured-img-wrap">
                <img src={item.image} alt={item.name} />
              </div>
              <div className="featured-info">
                <h3>{item.name}</h3>
                <p className="featured-desc">{item.description}</p>
                <div className="featured-bottom">
                  <div className="featured-meta">
                    <span className="featured-price">{formatBirr(item.price)}</span>
                    {r && (
                      <span className="featured-rating">★ {r.avg.toFixed(1)} ({r.count})</span>
                    )}
                  </div>
                  <button
                    className={`featured-btn${inCart ? ' in-cart' : ''}`}
                    onClick={() => { addToCart(item._id); show(`${item.name} added to cart`, 'success', 2000) }}
                  >
                    {inCart ? `In Cart (${cartItems[item._id]})` : 'Add to Cart'}
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

export default FeaturedItems
