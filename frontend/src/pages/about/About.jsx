import React, { useState, useEffect } from 'react'
import './About.css'
import { CAFE } from '../../cafeInfo'
import { useNavigate } from 'react-router-dom'
import usePageTitle from '../../hooks/usePageTitle'
import axios from 'axios'
import { API_URL } from '../../config'

const About = () => {
  usePageTitle('About Us');
  const navigate = useNavigate()
  const [stats, setStats] = useState({ ordersServed: 0, avgRating: 0, customers: 0 })

  useEffect(() => {
    axios.get(`${API_URL}/api/dashboard/public`)
      .then(res => setStats(res.data))
      .catch(() => {})
  }, [])
  return (
    <div className="about-page">

      {/* Hero */}
      <div className="about-hero">
        <div className="about-hero-text">
          <span className="about-eyebrow">☕ Our Story</span>
          <h1>Welcome to<br /><span>{CAFE.name}</span></h1>
          <p>Born in Woliso, built for the community. We serve fresh coffee, wholesome food and genuine Ethiopian hospitality — every single day.</p>
          <button onClick={() => navigate('/')}>Order Now →</button>
        </div>
      </div>

      {/* Values */}
      <div className="about-values">
        <div className="about-value-card">
          <span>🌿</span>
          <h3>Fresh Ingredients</h3>
          <p>Every dish is made from locally sourced, fresh ingredients. No shortcuts, no compromises.</p>
        </div>
        <div className="about-value-card">
          <span>⚡</span>
          <h3>Fast Delivery</h3>
          <p>We deliver within 30 minutes to your door, hot and ready to eat.</p>
        </div>
        <div className="about-value-card">
          <span>❤️</span>
          <h3>Made with Love</h3>
          <p>Our chefs bring passion and care to every cup of coffee and every plate we serve.</p>
        </div>
        <div className="about-value-card">
          <span>🤝</span>
          <h3>Community First</h3>
          <p>We are proudly local. Every order supports the families and farmers of Woliso.</p>
        </div>
      </div>

      {/* Story section */}
      <div className="about-story">
        <div className="about-story-text">
          <h2>A Cafe Built on Community</h2>
          <p>Lewi Cafe opened its doors in Woliso with a simple mission: to give people a place where they feel at home. Whether it is your morning coffee, a business lunch, or an evening meal with family — we are here for all of it.</p>
          <p>Over the years we have grown, but our values have never changed. We believe great food brings people together, and that is exactly what we set out to do — one cup, one plate at a time.</p>
          <p>Now with online ordering, we bring the Lewi Cafe experience straight to your door.</p>
        </div>
        <div className="about-story-stats">
          <div className="about-stat">
            <span className="about-stat-number">{stats.customers.toLocaleString()}+</span>
            <span className="about-stat-label">Happy Customers</span>
          </div>
          <div className="about-stat">
            <span className="about-stat-number">{stats.ordersServed.toLocaleString()}</span>
            <span className="about-stat-label">Orders Served</span>
          </div>
          <div className="about-stat">
            <span className="about-stat-number">{stats.avgRating > 0 ? `${stats.avgRating} ★` : 'New'}</span>
            <span className="about-stat-label">Customer Rating</span>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="about-cta">
        <h2>Ready to order?</h2>
        <p>Browse our full menu and get fresh food delivered to your door.</p>
        <button onClick={() => navigate('/')}>View Menu</button>
      </div>

    </div>
  )
}

export default About
