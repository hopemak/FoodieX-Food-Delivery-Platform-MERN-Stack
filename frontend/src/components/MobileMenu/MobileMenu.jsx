import React from 'react'
import './MobileMenu.css'
import { Link } from 'react-router-dom'

const MobileMenu = ({ open, onClose, user, onLogin, onLogout, t, lang, setLang, token, ADMIN_URL }) => {
  if (!open) return null
  return (
    <>
      <div className="mobile-overlay" onClick={onClose} />
      <div className="mobile-drawer">
        <div className="mobile-drawer-header">
          <span className="mobile-drawer-title">☕ Lewi Cafe</span>
          <button className="mobile-drawer-close" onClick={onClose}>✕</button>
        </div>

        {user && (
          <div className="mobile-user-info">
            <div className="mobile-avatar">{user.name?.charAt(0).toUpperCase()}</div>
            <div>
              <p className="mobile-user-name">{user.name}</p>
              <p className="mobile-user-email">{user.email}</p>
            </div>
          </div>
        )}

        <nav className="mobile-nav">
          <Link to="/" onClick={onClose} className="mobile-nav-item">🏠 {t('home')}</Link>
          <a href="/#explore-menu" onClick={onClose} className="mobile-nav-item">🍽️ {t('menu')}</a>
          <Link to="/about" onClick={onClose} className="mobile-nav-item">ℹ️ About Us</Link>
          <a href="/#contact" onClick={onClose} className="mobile-nav-item">📞 {t('contactUs')}</a>

          {user && <>
            <div className="mobile-nav-divider" />
            <Link to="/my-orders" onClick={onClose} className="mobile-nav-item">📦 {t('myOrders')}</Link>
            <Link to="/favorites" onClick={onClose} className="mobile-nav-item">♥ {t('favorites')}</Link>
            <Link to="/profile" onClick={onClose} className="mobile-nav-item">👤 My Profile</Link>
            {user.isAdmin && (
              <a href={`${ADMIN_URL}/#token=${token}`} onClick={onClose} className="mobile-nav-item">⚙️ {t('adminPanel')}</a>
            )}
          </>}
        </nav>

        <div className="mobile-lang">
          <label>🌐 Language</label>
          <select value={lang} onChange={e => { setLang(e.target.value); onClose(); }}>
            <option value="en">English</option>
            <option value="am">አማርኛ</option>
            <option value="om">Afaan Oromoo</option>
          </select>
        </div>

        <div className="mobile-actions">
          {user
            ? <button className="mobile-logout-btn" onClick={() => { onLogout(); onClose(); }}>🚪 {t('logout')}</button>
            : <button className="mobile-signin-btn" onClick={() => { onLogin(); onClose(); }}>Sign In / Register</button>
          }
        </div>
      </div>
    </>
  )
}

export default MobileMenu
