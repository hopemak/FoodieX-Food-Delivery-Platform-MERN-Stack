import React, { useState, useEffect } from 'react'
import Navbar from './components/Navbar/Navbar'
import Home from './pages/home/home'
import { Route, Routes, useLocation } from 'react-router-dom'
import Cart from './pages/cart/cart'
import LoginPopup from './components/LoginPopup/LoginPopup'
import Footer from './components/Footer/Footer'
import Order from './pages/order/Order'
import MyOrders from './pages/MyOrders/MyOrders'
import Favorites from './pages/favorites/Favorites'
import Profile from './pages/profile/Profile'
import About from './pages/about/About'
import OrderConfirm from './pages/OrderConfirm/OrderConfirm'
import NotFound from './pages/NotFound/NotFound'
import AdminDashboard from './pages/AdminDashboard/AdminDashboard'
import { useAuth } from './context/AuthContext'
import './brand.css'
import { LanguageProvider } from './i18n/LanguageContext'
import ContactSection from './components/ContactSection/ContactSection'
import { ToastProvider } from './components/Toast/Toast'
import ScrollToTop from './components/ScrollToTop/ScrollToTop'
import PromoBar from './components/PromoBar/PromoBar'
import Contact from './pages/contact/Contact'
import ResetPassword from './pages/ResetPassword/ResetPassword'
import InstallPrompt from './components/InstallPrompt/InstallPrompt'
import Waiter from './pages/Waiter/Waiter'

function App() {
  const [showLogin, setShowLogin] = useState(false)
  const { user } = useAuth()
  const location = useLocation()

  // Scroll to top on every route change
  useEffect(() => { window.scrollTo(0, 0) }, [location.pathname])

  useEffect(() => {
    if (new URLSearchParams(location.search).get('login')) setShowLogin(true)
  }, [location.search])

  const hideNavbar = location.pathname === '/cart' && !user

  return (
    <LanguageProvider>
      <ToastProvider>
        {showLogin && <LoginPopup setShowLogin={setShowLogin} />}

        <div className='app'>
          <PromoBar />
          {!hideNavbar && <Navbar setShowLogin={setShowLogin} />}

          <Routes>
            <Route path='/'                element={<Home />} />
            <Route path='/cart'            element={<Cart setShowLogin={setShowLogin} />} />
            <Route path='/order'           element={<Order />} />
            <Route path='/order-confirm'   element={<OrderConfirm />} />
            <Route path='/my-orders'       element={<MyOrders />} />
            <Route path='/favorites'       element={<Favorites />} />
            <Route path='/profile'         element={<Profile />} />
            <Route path='/about'           element={<About />} />
            <Route path='/contact'         element={<Contact />} />
            <Route path='/reset-password'  element={<ResetPassword />} />
            <Route path='/waiter'          element={<Waiter />} />
            <Route path='/admin/dashboard' element={<AdminDashboard />} />
            <Route path='*'               element={<NotFound />} />
          </Routes>
        </div>

        {location.pathname !== '/contact' && <ContactSection />}
        <Footer />
        <ScrollToTop />
        <InstallPrompt />
      </ToastProvider>
    </LanguageProvider>
  )
}

export default App
