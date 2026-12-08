import React, { useState, useEffect } from 'react'
import './PromoBar.css'
import { Tag, Truck, Coffee, Gift, X } from 'lucide-react'
import { useSettings } from '../../context/SettingsContext'

const staticMessages = [
  { icon: <Tag size={14} />,    text: 'Use code LEWI10 for 10% off your first order over 200 Birr' },
  { icon: <Truck size={14} />,  text: 'Free delivery when you earn 100 reward points' },
  { icon: <Coffee size={14} />, text: 'Fresh coffee & food delivered to your door in 30 minutes' },
  { icon: <Gift size={14} />,   text: 'Use code WELCOME50 — save 50 Birr on orders over 300 Birr' },
]

const PromoBar = () => {
  const settings = useSettings()
  // If admin set an announcement in Settings, show it as a pinned message first
  const messages = settings.announcement
    ? [{ icon: <Tag size={14} />, text: settings.announcement }, ...staticMessages]
    : staticMessages

  const [idx, setIdx] = useState(0)
  const [visible, setVisible] = useState(true)
  const [fade, setFade] = useState(true)

  useEffect(() => {
    const timer = setInterval(() => {
      setFade(false)
      setTimeout(() => {
        setIdx(p => (p + 1) % messages.length)
        setFade(true)
      }, 300)
    }, 4000)
    return () => clearInterval(timer)
  }, [messages.length])

  if (!visible) return null

  return (
    <div className="promo-bar">
      <div className={`promo-bar-inner ${fade ? 'fade-in' : 'fade-out'}`}>
        <span className="promo-bar-icon">{messages[idx].icon}</span>
        <span className="promo-bar-msg">{messages[idx].text}</span>
      </div>
      <button className="promo-bar-close" onClick={() => setVisible(false)} aria-label="Close">
        <X size={13} />
      </button>
    </div>
  )
}

export default PromoBar
