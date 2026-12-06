import React from 'react'
import './Navbar.css'
import { assets } from '../../assets/assets'
import { useAuth } from '../../context/AuthContext'
import lewiLogo from '../../assets/lewi-logo.png'

const Navbar = () => {
  const { logout } = useAuth()
  return (
    <div className='navbar'>
      <div className="brand">
        <img className='logo' src={lewiLogo} alt="Lewi Cafe" />
        <span className="brand-name">Woliso Lewi Cafe <small>Admin</small></span>
      </div>
      <img className='profile' src={assets.profile_image} alt="Log out" title="Click to log out" onClick={logout} style={{ cursor: 'pointer' }} />
    </div>
  )
}

export default Navbar