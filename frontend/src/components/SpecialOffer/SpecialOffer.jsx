import React from 'react'
import './SpecialOffer.css'
import { Percent, Truck, Leaf, Banknote, ArrowRight, Copy } from 'lucide-react'
import { useToast } from '../Toast/Toast'

const SpecialOffer = () => {
  const { show } = useToast()

  const copyCode = () => {
    navigator.clipboard.writeText('LEWI10').then(() => {
      show('Code LEWI10 copied to clipboard!', 'success', 2500)
    })
  }

  return (
    <section className="special-offer">
      {/* Left — text content */}
      <div className="offer-left">
        <div className="offer-badge">
          <Percent size={13} strokeWidth={2.5} />
          Limited Time Offer
        </div>
        <h2>Your First Order,<br /><span>10% Off</span></h2>
        <p>Use code <strong>LEWI10</strong> at checkout on any order over 200 Birr. Fresh food, fast delivery.</p>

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
          <span>LEWI10</span>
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
