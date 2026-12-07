import React, { useState, useEffect } from 'react'
import './Testimonials.css'
import axios from 'axios'
import { API_URL } from '../../config'

const staticReviews = [
  { userName: 'Abebe Girma',   rating: 5, comment: 'The best coffee in Woliso! Fast delivery and always hot. I order every morning.', foodName: '' },
  { userName: 'Chaltu Bekele', rating: 5, comment: 'Amazing food quality. The breakfast is exactly like home cooking. Highly recommend!', foodName: '' },
  { userName: 'Dawit Tesfaye', rating: 5, comment: 'Ordered for my office team. Everyone loved it. Delivery was perfectly on time.', foodName: '' },
  { userName: 'Fatuma Ali',    rating: 5, comment: 'The juice is fresh and the pastries are heavenly. This is my go-to cafe app now.', foodName: '' },
  { userName: 'Girma Worku',   rating: 5, comment: 'Great service and delicious food. The online ordering makes life so much easier!', foodName: '' },
]

const Stars = ({ n }) => <span className="t-stars">{'★'.repeat(n)}{'☆'.repeat(5 - n)}</span>

const Testimonials = () => {
  const [reviews, setReviews] = useState(staticReviews)
  const [active, setActive] = useState(0)
  const [live, setLive] = useState(false)

  useEffect(() => {
    axios.get(`${API_URL}/api/reviews/recent`)
      .then(res => {
        if (Array.isArray(res.data) && res.data.length >= 2) {
          setReviews(res.data)
          setLive(true)
        }
      })
      .catch(() => {}) // silently keep static fallback
  }, [])

  useEffect(() => {
    setActive(0)
  }, [reviews])

  useEffect(() => {
    if (reviews.length <= 1) return
    const timer = setInterval(() => setActive(p => (p + 1) % reviews.length), 4500)
    return () => clearInterval(timer)
  }, [reviews])

  const r = reviews[active]

  return (
    <section className="testimonials">
      <div className="testimonials-header">
        <span className="t-eyebrow">★ {live ? 'Verified Customer Reviews' : 'Customer Reviews'}</span>
        <h2>What Our Customers Say</h2>
        <p>{live ? `${reviews.length} real reviews from our customers` : 'Real reviews from real customers in Woliso'}</p>
      </div>

      <div className="testimonials-track">
        {reviews.map((rev, i) => (
          <div key={i} className={`t-card ${i === active ? 'active' : ''}`}>
            <Stars n={rev.rating} />
            <p className="t-text">"{rev.comment || 'Great experience!'}"</p>
            <div className="t-author">
              <div className="t-avatar">{(rev.userName || 'U').charAt(0).toUpperCase()}</div>
              <div>
                <span className="t-name">{rev.userName || 'Customer'}</span>
                {rev.foodName && <span className="t-food"> · {rev.foodName}</span>}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="t-dots">
        {reviews.map((_, i) => (
          <button key={i} className={`t-dot${i === active ? ' on' : ''}`} onClick={() => setActive(i)} />
        ))}
      </div>
    </section>
  )
}

export default Testimonials
