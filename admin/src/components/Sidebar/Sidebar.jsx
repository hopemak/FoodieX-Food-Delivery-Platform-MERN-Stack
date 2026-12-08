import React from 'react'
import './Sidebar.css'
import { assets } from '../../assets/assets'
import { NavLink } from 'react-router-dom'
import { useNotifications } from '../../context/NotificationContext'

const Sidebar = () => {
  const { pendingCount } = useNotifications()

  return (
    <div className='sidebar'>
      <div className="sidebar-options">
        <NavLink to='/dashboard' className="sidebar-option">
          <img src={assets.order_icon} alt="" />
          <p>Dashboard</p>
        </NavLink>
        <NavLink to='/add' className="sidebar-option">
          <img src={assets.add_icon} alt="" />
          <p>Add Items</p>
        </NavLink>
        <NavLink to='/list' className="sidebar-option">
          <img src={assets.order_icon} alt="" />
          <p>List Items</p>
        </NavLink>
        <NavLink to='/orders' className="sidebar-option">
          <img src={assets.order_icon} alt="" />
          <p>Orders</p>
          {pendingCount > 0 && (
            <span className="pending-badge">{pendingCount}</span>
          )}
        </NavLink>
        <NavLink to='/reviews' className="sidebar-option">
          <img src={assets.order_icon} alt="" />
          <p>Reviews</p>
        </NavLink>
        <NavLink to='/service-ratings' className="sidebar-option">
          <img src={assets.order_icon} alt="" />
          <p>Service Ratings</p>
        </NavLink>
        <NavLink to='/messages' className="sidebar-option">
          <img src={assets.order_icon} alt="" />
          <p>Messages</p>
        </NavLink>
        <NavLink to='/promos' className="sidebar-option">
          <img src={assets.order_icon} alt="" />
          <p>Promos</p>
        </NavLink>
        <NavLink to='/users' className="sidebar-option">
          <img src={assets.order_icon} alt="" />
          <p>Users</p>
        </NavLink>
        <NavLink to='/categories' className="sidebar-option">
          <img src={assets.order_icon} alt="" />
          <p>Categories</p>
        </NavLink>
        <NavLink to='/settings' className="sidebar-option">
          <img src={assets.order_icon} alt="" />
          <p>Settings</p>
        </NavLink>
        <NavLink to='/tables' className="sidebar-option">
          <img src={assets.order_icon} alt="" />
          <p>Tables &amp; QR</p>
        </NavLink>
        <NavLink to='/table-management' className="sidebar-option">
          <img src={assets.order_icon} alt="" />
          <p>Table Status</p>
        </NavLink>
        <NavLink to='/kitchen' className="sidebar-option">
          <img src={assets.order_icon} alt="" />
          <p>Kitchen Display</p>
        </NavLink>
      </div>
    </div>
  )
}

export default Sidebar
