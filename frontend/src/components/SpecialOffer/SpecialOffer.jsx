import React, { useEffect, useState } from 'react'
import './SpecialOffer.css'
import { Percent, Truck, Leaf, Banknote, ArrowRight, Copy } from 'lucide-react'
import { useToast } from '../Toast/Toast'
import axios from 'axios'
import { API_URL } from '../../config'

const SpecialOffer = () => {
  const { show } = useToast()
  const [promo, setPromo] = useState(null)

  useEffect(() => {
    axios.get(`${API_URL}/api/promos/public`)
      .then(res => {
        const list = res.data || []
        if (list.length > 0) setPromo(list[0])
      })
      .catch(() => {})
  }, [])

  const code = promo?.code || 'LEWI10'
  const desc = promo
    ? promo.description
    : '10% off your first order over 200 Birr'

  const copyCode = () => {
    navigator.clipboard.writeText(code).then(() => {
      show(`Code ${code} copied to clipboard!`, 'success', 2500)
    })
  }

  return (
    <section className="special-offer">
      {/* Left — text content */}
      <div className="offer-left">
        <div className="offer-badge">
          <Percent size={13} strokeWidth={2.5} />
          Active Offer
        </div>
        <h2>Your Next Order,<br /><span>Discounted</span></h2>
        <p>Use code <strong>{code}</strong> at checkout — {desc}.</p>

        <div className="offer-features">
          <div className="offer-feature">
            <Leaf size={16} strokeWidth={2} />
            <span>Fresh daily ingredients</span>
          </div>
          <div className="offer-feature">
            <Truck size={16} strokeWidth={2} />
            <span>30-minute delivery</span>
          </div>
          <div className="offer-feature">
            <Banknote size={16} strokeWidth={2} />
            <span>Cash on delivery</span>
          </div>
        </div>
      </div>

      {/* Right — code + CTA */}
      <div className="offer-right">
        <p className="offer-code-label">Your discount code</p>
        <button className="offer-code" onClick={copyCode} title="Click to copy">
          <span>{code}</span>
          <Copy size={16} strokeWidth={2} />
        </button>
        <p className="offer-code-hint">Click to copy</p>
        <a href="#explore-menu" style={{ textDecoration: 'none' }}>
          <button className="offer-btn">
            Order Now
            <ArrowRight size={16} strokeWidth={2.5} />
          </button>
        </a>
      </div>
    </section>
  )
}

export default SpecialOffer
