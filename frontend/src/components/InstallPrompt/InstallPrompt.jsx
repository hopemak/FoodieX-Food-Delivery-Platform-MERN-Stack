import React, { useEffect, useState } from 'react'
import './InstallPrompt.css'

const InstallPrompt = () => {
  const [prompt, setPrompt] = useState(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    // Don't show if already installed as standalone or previously dismissed
    if (window.matchMedia('(display-mode: standalone)').matches) return
    try { if (localStorage.getItem('pwa-dismissed')) return } catch {}

    const handler = (e) => { e.preventDefault(); setPrompt(e); setVisible(true) }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const install = async () => {
    if (!prompt) return
    prompt.prompt()
    const { outcome } = await prompt.userChoice
    if (outcome === 'accepted') setVisible(false)
    setPrompt(null)
  }

  const dismiss = () => {
    setVisible(false)
    try { localStorage.setItem('pwa-dismissed', '1') } catch {}
  }

  if (!visible) return null

  return (
    <div className="install-banner">
      <span className="install-icon">📱</span>
      <div className="install-text">
        <strong>Install FoodieX</strong>
        <span>Add to your home screen for quick access</span>
      </div>
      <button className="install-btn" onClick={install}>Install</button>
      <button className="install-dismiss" onClick={dismiss} aria-label="Dismiss">✕</button>
    </div>
  )
}

export default InstallPrompt
