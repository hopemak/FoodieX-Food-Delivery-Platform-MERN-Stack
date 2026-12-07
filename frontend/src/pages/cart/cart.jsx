import React, { useContext, useState } from 'react'
import './cart.css'
import { StoreContext } from '../../context/StoreContext'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { formatBirr, API_URL } from '../../config'
import { useLang } from '../../i18n/LanguageContext'
import usePageTitle from '../../hooks/usePageTitle'
import axios from 'axios'

const Cart = ({ setShowLogin }) => {
  usePageTitle('Cart')
  const { cartItems, food_list, removeFromCart, getTotalCartAmount } = useContext(StoreContext)
  const { user } = useAuth()
  const { t } = useLang()
  const navigate = useNavigate()

  const [promoCode, setPromoCode] = useState('')
  const [promoStatus, setPromoStatus] = useState(null) // { type: 'success'|'error', msg, discount }
  const [promoLoading, setPromoLoading] = useState(false)

  const subtotal = getTotalCartAmount()

  const applyPromo = async () => {
    if (!promoCode.trim()) return
    setPromoLoading(true)
    setPromoStatus(null)
    try {
      const items = food_list
        .filter(item => cartItems[item._id] > 0)
        .map(item => ({ foodId: item._id, quantity: cartItems[item._id] }))

      const res = await axios.post(
        `${API_URL}/api/orders`,
        { preview: true, items, zone: 'z1', promoCode: promoCode.trim() },
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      )
      const disc = res.data.discount || 0
      if (disc > 0) {
        setPromoStatus({ type: 'success', msg: `✅ Promo applied! You save ${formatBirr(disc)}`, discount: disc })
      } else {
        setPromoStatus({ type: 'error', msg: '❌ Promo code has no discount for this order.' })
      }
    } catch (err) {
      setPromoStatus({ type: 'error', msg: `❌ ${err.response?.data?.message || 'Invalid promo code'}` })
    } finally {
      setPromoLoading(false)
    }
  }

  const handleProceed = () => {
    // Pass the validated promo code to checkout via navigation state
    navigate('/order', { state: { promoCode: promoStatus?.type === 'success' ? promoCode : '' } })
  }

  // Not logged in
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
              <button className="cart-login-button primary" onClick={() => navigate('/')}>Browse Menu</button>
              <button className="cart-login-button secondary" onClick={() => setShowLogin && setShowLogin(true)}>Sign In</button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const discount = promoStatus?.type === 'success' ? (promoStatus.discount || 0) : 0
  const totalAfterPromo = Math.max(0, subtotal - discount)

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
        {food_list.map((item) => {
          if (cartItems[item._id] > 0) {
            return (
              <div key={item._id}>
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
          return null
        })}
      </div>

      <div className="cart-bottom">
        <div className="cart-total">
          <h2>{t('cartTotals')}</h2>
          <div>
            <div className="cart-total-details">
              <p>{t('subtotal')}</p>
              <p>{formatBirr(subtotal)}</p>
            </div>
            <hr />
            {discount > 0 && (
              <>
                <div className="cart-total-details">
                  <p>Promo Discount</p>
                  <p style={{ color: 'green', fontWeight: 700 }}>- {formatBirr(discount)}</p>
                </div>
                <hr />
              </>
            )}
            <div className="cart-total-details">
              <p>{t('deliveryFee')}</p>
              <p>{t('atCheckout')}</p>
            </div>
            <hr />
            <div className="cart-total-details">
              <b>{t('total')}</b>
              <b>{formatBirr(totalAfterPromo)}</b>
            </div>
          </div>
          <button onClick={handleProceed}>{t('proceed')}</button>
        </div>

        <div className="cart-promocode">
          <p>Have a promo code?</p>
          <p>Enter it below to get a discount on your order.</p>
          <div className='cart-promocode-input'>
            <input
              type="text"
              placeholder="Enter promo code"
              value={promoCode}
              onChange={(e) => { setPromoCode(e.target.value.toUpperCase()); setPromoStatus(null) }}
              onKeyDown={(e) => e.key === 'Enter' && applyPromo()}
            />
            <button onClick={applyPromo} disabled={promoLoading || !promoCode.trim()}>
              {promoLoading ? '…' : 'Apply'}
            </button>
          </div>
          {promoStatus && (
            <p className={`promo-feedback ${promoStatus.type}`}>{promoStatus.msg}</p>
          )}
        </div>
      </div>
    </div>
  )
}

export default Cart
