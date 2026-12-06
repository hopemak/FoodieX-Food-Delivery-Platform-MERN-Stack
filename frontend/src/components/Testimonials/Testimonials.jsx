import React, { useState, useEffect } from 'react'
import './Testimonials.css'

const reviews = [
  { name: 'Abebe Girma',   rating: 5, text: 'The best coffee in Woliso! Fast delivery and always hot. I order every morning.', avatar: 'A' },
  { name: 'Chaltu Bekele', rating: 5, text: 'Amazing food quality. The breakfast is exactly like home cooking. Highly recommend!', avatar: 'C' },
  { name: 'Dawit Tesfaye', rating: 5, text: 'Ordered for my office team. Everyone loved it. Delivery was perfectly on time.', avatar: 'D' },
  { name: 'Fatuma Ali',    rating: 5, text: 'The juice is fresh and the pastries are heavenly. This is my go-to cafe app now.', avatar: 'F' },
  { name: 'Girma Worku',   rating: 5, text: 'Great service and delicious food. The online ordering makes life so much easier!', avatar: 'G' },
]

const Stars = ({ n }) => <span className="t-stars">{'★'.repeat(n)}</span>

const Testimonials = () => {
  const [active, setActive] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => setActive(p => (p + 1) % reviews.length), 4500)
    return () => clearInterval(timer)
  }, [])

  return (
    <section className="testimonials">
      <div className="testimonials-header">
        <span className="t-eyebrow">★ Customer Reviews</span>
        <h2>What Our Customers Say</h2>
        <p>Real reviews from real customers in Woliso</p>
      </div>

      <div className="testimonials-track">
        {reviews.map((r, i) => (
          <div key={i} className={`t-card ${i === active ? 'active' : ''}`}>
            <Stars n={r.rating} />
            <p className="t-text">"{r.text}"</p>
            <div className="t-author">
              <div className="t-avatar">{r.avatar}</div>
              <span className="t-name">{r.name}</span>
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
