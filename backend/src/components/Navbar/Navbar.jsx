import { Link, useNavigate } from 'react-router-dom';
import React, { useState, useContext } from 'react'; 
import './Navbar.css';
import { assets } from '../../assets/assets';
import { StoreContext } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';

const Navbar = ({ setShowLogin }) => {
  const [menu, setMenu] = useState("home");
  const navigate = useNavigate();
  
  const { getTotalCartAmount, search, setSearch } = useContext(StoreContext);
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <Link to='/'><img src={assets.logo} alt="Logo" className="logo" /></Link>
      <ul className="navbar-menu">
        <Link to='/' onClick={() => setMenu("home")} className={menu === "home" ? "active" : ""}>Home</Link> 
        <a href="#explore-menu" onClick={() => setMenu("menu")} className={menu === "menu" ? "active" : ""}>Menu</a>
        <a href="#app-download" onClick={() => setMenu("mobile-app")} className={menu === "mobile-app" ? "active" : ""}>Mobile App</a>
        <a href="#footer" onClick={() => setMenu("contact-us")} className={menu === "contact-us" ? "active" : ""}>Contact Us</a>
      </ul>
      <div className="navbar-right">
        {/* Search input always visible */}
        <div className="navbar-search-container">
          <input 
            type="text" 
            placeholder="Search food..." 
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
            <Link to="/my-orders" className="my-orders-link">My Orders</Link>
            <button onClick={handleLogout} className="logout-btn">Logout</button>
          </>
        )}

        {!user && (
          <button onClick={() => setShowLogin(true)}>Sign In</button>
        )}
      </div>
    </nav>
  );
};

export default Navbar;