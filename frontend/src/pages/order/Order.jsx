import React, { useContext, useState, useEffect } from 'react'
import './order.css'
import { StoreContext } from '../../context/StoreContext'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { formatBirr, DELIVERY_ZONES, API_URL, MAX_ITEMS_PER_ORDER } from '../../config'
import { useLang } from '../../i18n/LanguageContext'

const Order = () => {
  const { cartItems, food_list, getTotalCartAmount, clearCart } = useContext(StoreContext)
  const { user, loading: authLoading } = useAuth()
  const { t } = useLang()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [zoneId, setZoneId] = useState(DELIVERY_ZONES[0].id)
  const [phone, setPhone] = useState('')
  const [note, setNote] = useState('')
  const [promoInput, setPromoInput] = useState('')
  const [discount, setDiscount] = useState(0)
  const [promoMsg, setPromoMsg] = useState('')
  const [points, setPoints] = useState(0)
  const [rewardOn, setRewardOn] = useState(false)

  useEffect(() => {
    if (!user) return
    axios.post(`${API_URL}/api/orders`, { preview: true })
      .then(res => setPoints(res.data.points || 0))
      .catch(() => {})
  }, [user])
  const [address, setAddress] = useState({
    street: '',
    city: '',
    postalCode: '',
    country: 'Ethiopia'
  })

  const subtotal = getTotalCartAmount()
  const baseFee = subtotal === 0 ? 0 : (DELIVERY_ZONES.find(z => z.id === zoneId)?.fee ?? DELIVERY_ZONES[0].fee)
  const freeDelivery = rewardOn && points >= 100 && subtotal > 0
  const deliveryFee = freeDelivery ? 0 : baseFee
  const totalQty = Object.values(cartItems).reduce((n, q) => n + (q > 0 ? q : 0), 0)
  const overLimit = totalQty > MAX_ITEMS_PER_ORDER
  const total = Math.max(0, subtotal - discount) + deliveryFee

  const applyPromo = async () => {
    try {
      const items = food_list
        .filter(item => cartItems[item._id] > 0)
        .map(item => ({ foodId: item._id, quantity: cartItems[item._id] }))
      const res = await axios.post(`${API_URL}/api/orders`, { preview: true, items, zone: zoneId, promoCode: promoInput })
      setDiscount(res.data.discount || 0)
      setPromoMsg(res.data.discount ? `- ${formatBirr(res.data.discount)}` : '')
    } catch (err) {
      setDiscount(0)
      setPromoMsg(err.response?.data?.message || 'Invalid promo code')
    }
  }

  const handlePlaceOrder = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const orderItems = food_list
        .filter(item => cartItems[item._id] > 0)
        .map(item => ({
          foodId: item._id,
          name: item.name,
          quantity: cartItems[item._id],
          price: item.price,
        }))

      const response = await axios.post(`${API_URL}/api/orders`, {
        items: orderItems,
        totalAmount: total,
        address,
        phone, note, zone: zoneId, promoCode: promoInput, useReward: rewardOn,
        paymentId: 'manual',
        paymentStatus: 'pending'
      })

      alert('Order placed successfully! It is pending admin confirmation.')
      clearCart()
      navigate('/')
    } catch (err) {
      console.error('Order error:', err)
      // Show detailed error from server if available
      const errorMessage = err.response?.data?.message || err.message || 'Unknown error'
      alert(`Failed to place order: ${errorMessage}`)
    } finally {
      setLoading(false)
    }
  }

  if (authLoading) {
    return <div className="order-container">Loading...</div>
  }

  if (!user) {
    return (
      <div className="order-container">
        <p>Please log in to proceed with checkout.</p>
        <button onClick={() => navigate('/')}>Go Home</button>
      </div>
    )
  }

  if (subtotal === 0) {
    return (
      <div className="order-container">
        <p>Your cart is empty.</p>
        <button onClick={() => navigate('/menu')}>Browse Menu</button>
      </div>
    )
  }

  return (
    <div className="order-container">
      <h2>{t('checkout')}</h2>
      <div className="order-summary">
        <h3>{t('orderSummary')}</h3>
        {food_list
          .filter(item => cartItems[item._id] > 0)
          .map(item => (
            <div key={item._id} className="order-item">
              <span>{item.name} x{cartItems[item._id]}</span>
              <span>{formatBirr(item.price * cartItems[item._id])}</span>
            </div>
          ))}
        <hr />
        <div className="order-total">
          <span>{t('subtotal')}</span> <span>{formatBirr(subtotal)}</span>
        </div>
        <div className="order-total">
          <span>{t('deliveryFee')}</span> <span>{formatBirr(deliveryFee)}</span>
        </div>
        {discount > 0 && (
          <div className="order-total"><span>{t('discount')}</span> <span>-{formatBirr(discount)}</span></div>
        )}
        <div className="order-total final">
          <span>{t('total')}</span> <span>{formatBirr(total)}</span>
        </div>
      </div>

      <form onSubmit={handlePlaceOrder} className="checkout-form">
        <h3>{t('deliveryAddress')}</h3>
        <input
          type="text"
          placeholder={t('street')}
          value={address.street}
          onChange={(e) => setAddress({ ...address, street: e.target.value })}
          required
        />
        <input
          type="text"
          placeholder={t('city')}
          value={address.city}
          onChange={(e) => setAddress({ ...address, city: e.target.value })}
          required
        />
        <input
          type="text"
          placeholder={t('postal')}
          value={address.postalCode}
          onChange={(e) => setAddress({ ...address, postalCode: e.target.value })}
          required
        />
        <input
          type="text"
          placeholder={t('country')}
          value={address.country}
          onChange={(e) => setAddress({ ...address, country: e.target.value })}
          required
        />

        <select value={zoneId} onChange={(e) => setZoneId(e.target.value)} required>
          {DELIVERY_ZONES.map(z => (
            <option key={z.id} value={z.id}>{t('zoneLabel')}: {z.label} ({formatBirr(z.fee)})</option>
          ))}
        </select>
        <input type="tel" placeholder={t('phoneLabel')} value={phone} onChange={(e) => setPhone(e.target.value)} required />
        <textarea placeholder={t('noteLabel')} value={note} onChange={(e) => setNote(e.target.value)} rows="3" maxLength="300" />

        <div className="promo-row">
          <input type="text" placeholder={t('promoLabel')} value={promoInput} onChange={(e) => setPromoInput(e.target.value)} />
          <button type="button" onClick={applyPromo}>{t('apply')}</button>
        </div>
        {promoMsg && <p className="promo-msg">{promoMsg}</p>}
        {points >= 100 && (
          <label className="reward-row">
            <input type="checkbox" checked={rewardOn} onChange={(e) => setRewardOn(e.target.checked)} />
            {t('useReward')} ({t('rewardPoints')}: {points})
          </label>
        )}
        {overLimit && <p className="promo-msg">{t('itemLimit')}</p>}

        <button type="submit" disabled={loading || overLimit}>
          {loading ? t('placing') : `${t('placeOrder')} (${formatBirr(total)})`}
        </button>
        <p className="payment-note">{t('codNote')}</p>
      </form>
    </div>
  )
}

export default Order