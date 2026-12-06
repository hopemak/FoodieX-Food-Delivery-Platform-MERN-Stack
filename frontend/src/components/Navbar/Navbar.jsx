import { Link, useNavigate } from 'react-router-dom';
import React, { useState, useContext, useEffect } from 'react';
import './Navbar.css';
import { assets } from '../../assets/assets';
import { StoreContext } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';
import { ADMIN_URL } from '../../config';
import { useLang } from '../../i18n/LanguageContext';
import MobileMenu from '../MobileMenu/MobileMenu';

const Navbar = ({ setShowLogin }) => {
  const [menu, setMenu] = useState("home");
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const { getTotalCartAmount, search, setSearch, refreshFavorites } = useContext(StoreContext);
  const { user, token, logout } = useAuth();
  useEffect(() => { if (refreshFavorites) refreshFavorites(); }, [token]);
  const { t, lang, setLang } = useLang();

  const handleLogout = () => { logout(); navigate('/'); };
  const cartCount = getTotalCartAmount();

  return (
    <>
      <nav className="navbar">
        <Link to='/'><img src={assets.logo} alt="Logo" className="logo" /></Link>

        <ul className="navbar-menu">
          <Link to='/' onClick={() => setMenu("home")} className={menu === "home" ? "active" : ""}>{t('home')}</Link>
          <a href="#explore-menu" onClick={() => setMenu("menu")} className={menu === "menu" ? "active" : ""}>{t('menu')}</a>
          <Link to="/about" onClick={() => setMenu("about")} className={menu === "about" ? "active" : ""}>About</Link>
          <Link to="/contact" onClick={() => setMenu("contact-us")} className={menu === "contact-us" ? "active" : ""}>{t('contactUs')}</Link>
        </ul>

        <div className="navbar-right">
          <select className="lang-select" value={lang} onChange={(e) => setLang(e.target.value)}>
            <option value="en">English</option>
            <option value="am">አማርኛ</option>
            <option value="om">Afaan Oromoo</option>
          </select>

          <div className="navbar-search-container">
            <input
              type="text"
              placeholder={t('search')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-input"
            />
            <img src={assets.search_icon} alt="Search" className="search-icon" />
          </div>

          <div className="navbar-search-icon">
            <Link to='/cart'><img src={assets.basket_icon} alt="Cart" /></Link>
            <div className={cartCount === 0 ? "" : "dot"}></div>
          </div>

          {user && (
            <>
              <Link to="/my-orders" className="my-orders-link">{t('myOrders')}</Link>
              <Link to="/favorites" className="my-orders-link">♥ {t('favorites')}</Link>
              <Link to="/profile" className="my-orders-link">👤 {user.name?.split(' ')[0]}</Link>
              {user.isAdmin && (
                <>
                  <a href={`${ADMIN_URL}/#token=${token}`} className="my-orders-link">{t('adminPanel')}</a>
                  <Link to="/admin/dashboard" className="my-orders-link">📊 Stats</Link>
                </>
              )}
              <button onClick={handleLogout} className="logout-btn">{t('logout')}</button>
            </>
          )}

          {!user && (
            <button onClick={() => setShowLogin(true)}>{t('signIn')}</button>
          )}

          <button className="hamburger-btn" onClick={() => setMobileOpen(true)} aria-label="Open menu">
            <span /><span /><span />
          </button>
        </div>
      </nav>

      <MobileMenu
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        user={user}
        onLogin={() => setShowLogin(true)}
        onLogout={handleLogout}
        t={t}
        lang={lang}
        setLang={setLang}
        token={token}
        ADMIN_URL={ADMIN_URL}
      />
    </>
  );
};

export default Navbar;
