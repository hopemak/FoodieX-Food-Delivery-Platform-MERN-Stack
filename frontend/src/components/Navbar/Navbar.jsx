import { Link, useNavigate } from 'react-router-dom';
import React, { useState, useContext, useEffect } from 'react'; 
import './Navbar.css';
import { assets } from '../../assets/assets';
import { StoreContext } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';
import { ADMIN_URL } from '../../config';
import { useLang } from '../../i18n/LanguageContext';

const Navbar = ({ setShowLogin }) => {
  const [menu, setMenu] = useState("home");
  const navigate = useNavigate();
  
    const { getTotalCartAmount, search, setSearch, refreshFavorites } = useContext(StoreContext);
  const { user, token, logout } = useAuth();
  useEffect(() => { if (refreshFavorites) refreshFavorites(); }, [token]);
  const { t, lang, setLang } = useLang();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <Link to='/'><img src={assets.logo} alt="Logo" className="logo" /></Link>
      <ul className="navbar-menu">
        <Link to='/' onClick={() => setMenu("home")} className={menu === "home" ? "active" : ""}>{t('home')}</Link> 
        <a href="#explore-menu" onClick={() => setMenu("menu")} className={menu === "menu" ? "active" : ""}>{t('menu')}</a>
        <a href="#app-download" onClick={() => setMenu("mobile-app")} className={menu === "mobile-app" ? "active" : ""}>{t('mobileApp')}</a>
        <a href="#contact" onClick={() => setMenu("contact-us")} className={menu === "contact-us" ? "active" : ""}>{t('contactUs')}</a>
      </ul>
      <div className="navbar-right">
        <select className="lang-select" value={lang} onChange={(e) => setLang(e.target.value)}>
          <option value="en">English</option>
          <option value="am">አማርኛ</option>
          <option value="om">Afaan Oromoo</option>
        </select>
        {/* Search input always visible */}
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
          <div className={getTotalCartAmount() === 0 ? "" : "dot"}></div>
        </div>

        {user && (
          <>
            <Link to="/my-orders" className="my-orders-link">{t('myOrders')}</Link>
            <Link to="/favorites" className="my-orders-link">♥ {t('favorites')}</Link>
            {user.isAdmin && (
              <a href={`${ADMIN_URL}/#token=${token}`} className="my-orders-link">{t('adminPanel')}</a>
            )}
            <button onClick={handleLogout} className="logout-btn">{t('logout')}</button>
          </>
        )}

        {!user && (
          <button onClick={() => setShowLogin(true)}>{t('signIn')}</button>
        )}
      </div>
    </nav>
  );
};

export default Navbar;