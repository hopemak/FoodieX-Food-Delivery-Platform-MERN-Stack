import React from 'react'
import './Navbar.css'
import { assets } from '../../assets/assets'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationContext'
import { NavLink } from 'react-router-dom'
import lewiLogo from '../../assets/lewi-logo.png'

const Navbar = () => {
  const { logout } = useAuth()
  const { pendingCount } = useNotifications()

  return (
    <div className='navbar'>
      <div className="brand">
        <img className='logo' src={lewiLogo} alt="Lewi Cafe" />
        <span className="brand-name">Woliso Lewi Cafe <small>Admin</small></span>
      </div>
      <div className="navbar-right">
        {pendingCount > 0 && (
          <NavLink to="/orders" className="navbar-alert">
            🔔 <span>{pendingCount} pending order{pendingCount > 1 ? 's' : ''}</span>
          </NavLink>
        )}
        <img
          className='profile'
          src={assets.profile_image}
          alt="Log out"
          title="Click to log out"
          onClick={logout}
          style={{ cursor: 'pointer' }}
        />
      </div>
    </div>
  )
}

export default Navbar
