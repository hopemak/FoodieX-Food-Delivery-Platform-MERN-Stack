import React, { useState, useEffect } from 'react'
import './Testimonials.css'
import axios from 'axios'
import { API_URL } from '../../config'

const Stars = ({ n }) => <span className="t-stars">{'★'.repeat(n)}{'☆'.repeat(5 - n)}</span>

const Testimonials = () => {
  const [reviews, setReviews] = useState([])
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
      .catch(() => {})
  }, [])

  useEffect(() => { setActive(0) }, [reviews])

  useEffect(() => {
    if (reviews.length <= 1) return
    const timer = setInterval(() => setActive(p => (p + 1) % reviews.length), 4500)
    return () => clearInterval(timer)
  }, [reviews])

  return (
    <section className="testimonials">
      <div className="testimonials-header">
        <span className="t-eyebrow">★ {live ? 'Verified Customer Reviews' : 'Customer Reviews'}</span>
        <h2>What Our Customers Say</h2>
        <p>{live ? `${reviews.length} real reviews from our customers` : 'Be the first to leave a review!'}</p>
      </div>

      {!live && (
        <div className="t-empty-state">
          <span className="t-empty-icon">💬</span>
          <p className="t-empty-title">No reviews yet</p>
          <p className="t-empty-text">Order something delicious, then come back and tell everyone how it was.</p>
        </div>
      )}

      {live && (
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
      )}

      {live && reviews.length > 1 && (
        <div className="t-dots">
          {reviews.map((_, i) => (
            <button key={i} className={`t-dot${i === active ? ' on' : ''}`} onClick={() => setActive(i)} />
          ))}
        </div>
      )}
    </section>
  )
}

export default Testimonials
