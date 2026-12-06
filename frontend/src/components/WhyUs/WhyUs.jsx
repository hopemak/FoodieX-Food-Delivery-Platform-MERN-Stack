import React from 'react'
import './WhyUs.css'
import { Zap, Leaf, Smartphone, Star, BadgeDollarSign, ShieldCheck } from 'lucide-react'

const features = [
  {
    icon: <Zap size={32} strokeWidth={1.8} />,
    title: 'Fast Delivery',
    desc: 'Hot food at your door in 30 minutes or less, every time.',
  },
  {
    icon: <Leaf size={32} strokeWidth={1.8} />,
    title: 'Fresh Ingredients',
    desc: 'Locally sourced, fresh every morning. No frozen shortcuts.',
  },
  {
    icon: <Smartphone size={32} strokeWidth={1.8} />,
    title: 'Easy Ordering',
    desc: 'Order in seconds from your phone, tablet or desktop.',
  },
  {
    icon: <Star size={32} strokeWidth={1.8} />,
    title: 'Top Rated',
    desc: '4.9 stars from hundreds of happy customers in Woliso.',
  },
  {
    icon: <BadgeDollarSign size={32} strokeWidth={1.8} />,
    title: 'Best Value',
    desc: 'Premium quality at fair prices. Loyalty rewards on every order.',
  },
  {
    icon: <ShieldCheck size={32} strokeWidth={1.8} />,
    title: 'Safe & Secure',
    desc: 'Your data and payments are always protected.',
  },
]

const WhyUs = () => (
  <section className="why-us">
    <div className="why-us-header">
      <span className="why-us-eyebrow">Why choose us</span>
      <h2>The Lewi Cafe Difference</h2>
      <p>We don't just deliver food — we deliver an experience worth coming back for.</p>
    </div>
    <div className="why-us-grid">
      {features.map((f, i) => (
        <div className="why-card" key={i}>
          <div className="why-card-icon">{f.icon}</div>
          <h3>{f.title}</h3>
          <p>{f.desc}</p>
        </div>
      ))}
    </div>
  </section>
)

export default WhyUs
