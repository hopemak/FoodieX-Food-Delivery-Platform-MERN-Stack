import React, { useState } from 'react'
import Navbar from './components/Navbar/Navbar'
import Home from './pages/home/home'
import { Route, Routes, useLocation } from 'react-router-dom'
import Menu from './pages/menu/menu'
import Cart from './pages/cart/cart'
import LoginPopup from './components/LoginPopup/LoginPopup'
import Footer from './components/Footer/Footer'
import Order from './pages/order/Order'
import MyOrders from './pages/MyOrders/MyOrders'
import { useAuth } from './context/AuthContext'

function App() {
  const [showLogin, setShowLogin] = useState(false)
  const { user } = useAuth()
  const location = useLocation()

  // Hide navbar only on /cart when user is NOT logged in
  const hideNavbar = location.pathname === '/cart' && !user

  return (
    <>
      {showLogin && <LoginPopup setShowLogin={setShowLogin} />}

      <div className='app'>
        {/* Render navbar only if hideNavbar is false */}
        {!hideNavbar && <Navbar setShowLogin={setShowLogin} />}
        
        <Routes>
          <Route path='/' element={<Home />} />
          <Route path='/menu' element={<Menu />} />
          {/* 👇 Only one cart route – with setShowLogin prop */}
          <Route path='/cart' element={<Cart setShowLogin={setShowLogin} />} />
          <Route path='/order' element={<Order />} />
          <Route path='/my-orders' element={<MyOrders />} />
          {/* Add other routes as needed */}
        </Routes>
      </div>
      <Footer />
    </>
  )
}

export default App