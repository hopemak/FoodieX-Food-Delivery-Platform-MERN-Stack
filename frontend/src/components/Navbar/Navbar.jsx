import React, { useState, useContext, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import './Navbar.css';
import { assets } from '../../assets/assets';
import { StoreContext } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';
import { ADMIN_URL } from '../../config';
import { useLang } from '../../i18n/LanguageContext';
import MobileMenu from '../MobileMenu/MobileMenu';
import {
  ShoppingCart, Heart, User, LogOut, Search, X,
  ClipboardList, LayoutDashboard, UtensilsCrossed, ShieldCheck,
} from 'lucide-react';

const Navbar = ({ setShowLogin }) => {
  const [menu, setMenu] = useState("home");
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const { getTotalCartAmount, search, setSearch, refreshFavorites, cartItems } = useContext(StoreContext);
  const { user, token, logout } = useAuth();
  useEffect(() => { if (refreshFavorites) refreshFavorites(); }, [token]);
  const { t, lang, setLang } = useLang();

  const handleLogout = () => { logout(); navigate('/'); };
  const totalQty = Object.values(cartItems).reduce((n, q) => n + (q > 0 ? q : 0), 0);

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    if (location.pathname !== '/') navigate('/');
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (location.pathname !== '/') navigate('/');
    setTimeout(() => {
      document.getElementById('food-display')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  return (
    <>
      <nav className="navbar">
        {/* Logo */}
        <Link to='/' className="nav-logo-link">
          <img src={assets.logo} alt="Woliso Lewi Cafe" className="logo" />
        </Link>

        {/* Main nav links */}
        <ul className="navbar-menu">
          <li>
            <Link to='/' onClick={() => setMenu("home")} className={`nav-link ${menu === "home" ? "active" : ""}`}>
              {t('home')}
            </Link>
          </li>
          <li>
            <a href="#explore-menu" onClick={() => setMenu("menu")} className={`nav-link ${menu === "menu" ? "active" : ""}`}>
              {t('menu')}
            </a>
          </li>
          <li>
            <Link to="/about" onClick={() => setMenu("about")} className={`nav-link ${menu === "about" ? "active" : ""}`}>
              About
            </Link>
          </li>
          <li>
            <Link to="/contact" onClick={() => setMenu("contact-us")} className={`nav-link ${menu === "contact-us" ? "active" : ""}`}>
              {t('contactUs')}
            </Link>
          </li>
        </ul>

        {/* Right section */}
        <div className="navbar-right">

          {/* Language */}
          <select className="lang-select" value={lang} onChange={(e) => setLang(e.target.value)}>
            <option value="en">EN</option>
            <option value="am">አማ</option>
            <option value="om">OM</option>
          </select>

          {/* Search */}
          <form className="navbar-search-container" onSubmit={handleSearchSubmit}>
            <Search size={15} className="search-icon-lucide" />
            <input
              type="text"
              placeholder={t('search')}
              value={search}
              onChange={handleSearchChange}
              className="search-input"
            />
            {search && (
              <button type="button" className="search-clear-btn" onClick={() => setSearch('')} aria-label="Clear">
                <X size={13} />
              </button>
            )}
          </form>

          {/* Cart */}
          <Link to='/cart' className="nav-icon-btn" aria-label="Cart">
            <ShoppingCart size={22} />
            {totalQty > 0 && <span className="nav-badge">{totalQty}</span>}
          </Link>

          {/* Logged in */}
          {user && (
            <>
              <Link to="/my-orders" className="nav-icon-btn" title="My Orders">
                <ClipboardList size={22} />
              </Link>

              <Link to="/favorites" className="nav-icon-btn" title="Favourites">
                <Heart size={22} />
              </Link>

              {/* Profile with name */}
              <Link to="/profile" className="nav-user-btn" title="Profile">
                <User size={16} />
                <span>{user.name?.split(' ')[0]}</span>
              </Link>

              {user.isAdmin && (
                <>
                  <a href={`${ADMIN_URL}/#token=${token}`} className="nav-icon-btn" title="Admin Panel">
                    <ShieldCheck size={22} />
                  </a>
                  <Link to="/admin/dashboard" className="nav-icon-btn" title="Stats">
                    <LayoutDashboard size={22} />
                  </Link>
                </>
              )}

              {(user.isWaiter || user.isAdmin) && (
                <Link to="/waiter" className="nav-icon-btn" title="Waiter Dashboard">
                  <UtensilsCrossed size={22} />
                </Link>
              )}

              <button onClick={handleLogout} className="nav-logout-btn" title="Logout">
                <LogOut size={16} />
                <span>{t('logout')}</span>
              </button>
            </>
          )}

          {/* Guest sign-in */}
          {!user && (
            <button onClick={() => setShowLogin(true)} className="nav-signin-btn">
              {t('signIn')}
            </button>
          )}

          {/* Hamburger */}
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
