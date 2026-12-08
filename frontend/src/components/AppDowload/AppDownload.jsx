import React, { useState, useEffect } from 'react'
import './AppDownload.css'
import { useLang } from '../../i18n/LanguageContext'

const AppDownload = () => {
  const { t } = useLang()
  const [installPrompt, setInstallPrompt] = useState(null)
  const [installed, setInstalled]         = useState(false)

  useEffect(() => {
    // Already installed as standalone
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setInstalled(true)
      return
    }
    const handler = (e) => { e.preventDefault(); setInstallPrompt(e) }
    window.addEventListener('beforeinstallprompt', handler)
    window.addEventListener('appinstalled', () => setInstalled(true))
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const handleInstall = async () => {
    if (!installPrompt) return
    installPrompt.prompt()
    const { outcome } = await installPrompt.userChoice
    if (outcome === 'accepted') setInstalled(true)
    setInstallPrompt(null)
  }

  return (
    <div className='app-download' id='app-download'>
      <p>{t('appText')}</p>
      <div className="app-download-platforms">
        {installed ? (
          <div className="app-installed-badge">
            <span>✅</span>
            <span>App installed on your device</span>
          </div>
        ) : installPrompt ? (
          <button className="app-install-btn" onClick={handleInstall}>
            <span>📱</span>
            <div>
              <small>Add to</small>
              <strong>Home Screen</strong>
            </div>
          </button>
        ) : (
          <div className="app-browser-hint">
            <span>📱</span>
            <span>Open in Chrome or Edge and use <b>Add to Home Screen</b> to install</span>
          </div>
        )}
      </div>
    </div>
  )
}

export default AppDownload
