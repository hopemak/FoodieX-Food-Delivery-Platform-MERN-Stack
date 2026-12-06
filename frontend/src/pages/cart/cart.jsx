import React, { useContext } from 'react'
import './cart.css'
import { StoreContext } from '../../context/StoreContext'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { formatBirr, DELIVERY_FEE } from '../../config'
import { useLang } from '../../i18n/LanguageContext'
import usePageTitle from '../../hooks/usePageTitle'

const Cart = ({ setShowLogin }) => {
  usePageTitle('Cart');  // 👈 accept setShowLogin as prop
  const { cartItems, food_list, removeFromCart, getTotalCartAmount } = useContext(StoreContext)
  const { user } = useAuth()
  const { t } = useLang()
  const navigate = useNavigate()

  // Enhanced login prompt when user is not authenticated
  if (!user) {
    return (
      <div className="cart-login-message">
        <div className="cart-login-card">
          <div className="cart-login-image">
            <img 
              src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=500&auto=format" 
              alt="Delicious Food" 
            />
          </div>
          <div className="cart-login-content">
            <h2>Hungry? You're in the right place!</h2>
            <p>Log in to see your cart and discover amazing dishes waiting for you.</p>
            <div className="cart-login-buttons">
              <button 
                className="cart-login-button primary" 
                onClick={() => navigate('/')}
              >
                Browse Menu
              </button>
              <button 
                className="cart-login-button secondary" 
                onClick={() => setShowLogin && setShowLogin(true)}
              >
                Sign In
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className='cart'>
      <div className="cart-items">
        <div className="cart-items-title">
          <p>{t('items')}</p>
          <p>{t('title')}</p>
          <p>{t('price')}</p>
          <p>{t('quantity')}</p>
          <p>{t('total')}</p>
          <p>{t('remove')}</p>
        </div>
        <br />
        <hr />
        {food_list.map((item, index) => {
          if (cartItems[item._id] > 0) {
            return (
              <div key={index}>
                <div className='cart-items-title cart-items-item'>
                  <img src={item.image} alt="" />
                  <p>{item.name}</p>
                  <p>{formatBirr(item.price)}</p>
                  <p>{cartItems[item._id]}</p>
                  <p>{formatBirr(item.price * cartItems[item._id])}</p>
                  <p onClick={() => removeFromCart(item._id)} className='cross'>x</p>
                </div>
                <hr />
              </div>
            )
          }
          return null;
        })}
      </div>

      <div className="cart-bottom">
        <div className="cart-total">
          <h2>{t('cartTotals')}</h2>
          <div>
            <div className="cart-total-details">
              <p>{t('subtotal')}</p>
              <p>{formatBirr(getTotalCartAmount())}</p>
            </div>
            <hr />
            <div className="cart-total-details">
              <p>{t('deliveryFee')}</p>
              <p>{t('atCheckout')}</p>
            </div>
            <hr />
            <div className="cart-total-details">
              <b>{t('total')}</b>
              <b>{formatBirr(getTotalCartAmount())}</b>
            </div>
          </div>
          <button onClick={() => navigate('/order')}>{t('proceed')}</button>
        </div>
        <div className="cart-promocode">
          <div>
            <p>If you have a promo code, Enter it here</p>
            <div className='cart-promocode-input'>
              <input type="text" placeholder='promo code' />
              <button>Submit</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Cart