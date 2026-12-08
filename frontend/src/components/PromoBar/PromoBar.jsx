import React, { useState, useEffect } from 'react'
import './PromoBar.css'
import { Tag, Truck, Coffee, X } from 'lucide-react'
import { useSettings } from '../../context/SettingsContext'
import axios from 'axios'
import { API_URL } from '../../config'

const fallbackMessages = [
  { icon: <Truck size={14} />, text: 'Free delivery when you earn 100 reward points' },
  { icon: <Coffee size={14} />, text: 'Fresh coffee & food delivered to your door in 30 minutes' },
]

const PromoBar = () => {
  const settings = useSettings()
  const [promos, setPromos] = useState([])

  useEffect(() => {
    axios.get(`${API_URL}/api/promos/public`)
      .then(res => setPromos(res.data || []))
      .catch(() => {})
  }, [])

  // Build messages from real DB promos only
  const promoMessages = promos.map(p => ({
    icon: <Tag size={14} />,
    text: `Use code ${p.code} — ${p.description}`,
  }))

  // Announcement from admin settings comes first if set
  const announcementMsg = settings.announcement
    ? [{ icon: <Tag size={14} />, text: settings.announcement }]
    : []

  const messages = [...announcementMsg, ...promoMessages, ...fallbackMessages]

  const [idx, setIdx] = useState(0)
  const [visible, setVisible] = useState(true)
  const [fade, setFade] = useState(true)

  useEffect(() => {
    if (messages.length <= 1) return
    const timer = setInterval(() => {
      setFade(false)
      setTimeout(() => {
        setIdx(p => (p + 1) % messages.length)
        setFade(true)
      }, 300)
    }, 4000)
    return () => clearInterval(timer)
  }, [messages.length])

  if (!visible || messages.length === 0) return null

  return (
    <div className="promo-bar">
      <div className={`promo-bar-inner ${fade ? 'fade-in' : 'fade-out'}`}>
        <span className="promo-bar-icon">{messages[idx]?.icon}</span>
        <span className="promo-bar-msg">{messages[idx]?.text}</span>
      </div>
      <button className="promo-bar-close" onClick={() => setVisible(false)} aria-label="Close">
        <X size={13} />
      </button>
    </div>
  )
}

export default PromoBar
