import React, { useContext, useState, useEffect } from 'react'
import './order.css'
import { StoreContext } from '../../context/StoreContext'
import { useAuth } from '../../context/AuthContext'
import { useNavigate, useLocation } from 'react-router-dom'
import axios from 'axios'
import { formatBirr, API_URL, DELIVERY_ZONES as STATIC_ZONES, MAX_ITEMS_PER_ORDER as STATIC_MAX } from '../../config'
import { useSettings } from '../../context/SettingsContext'
import { useLang } from '../../i18n/LanguageContext'
import usePageTitle from '../../hooks/usePageTitle'

const Order = () => {
  const { cartItems, food_list, getTotalCartAmount, clearCart } = useContext(StoreContext)
  const { user, loading: authLoading } = useAuth()
  const { t } = useLang()
  const settings = useSettings()
  const DELIVERY_ZONES = settings.deliveryZones.length > 0 ? settings.deliveryZones : STATIC_ZONES
  const MAX_ITEMS_PER_ORDER = settings.maxItemsPerOrder || STATIC_MAX
  usePageTitle('Checkout')
  const navigate = useNavigate()
  const { state: navState, search: navSearch } = useLocation()
  const [loading, setLoading] = useState(false)
  const [zoneId, setZoneId] = useState(null)
  const [phone, setPhone] = useState('')
  const [note, setNote] = useState('')
  const [promoInput, setPromoInput] = useState(navState?.promoCode || '')
  const [discount, setDiscount] = useState(0)
  const [promoMsg, setPromoMsg] = useState('')
  const [points, setPoints] = useState(0)
  const [rewardOn, setRewardOn] = useState(false)
  const [tier, setTier] = useState(null)
  const [savedAddresses, setSavedAddresses] = useState([])
  const [selectedAddressId, setSelectedAddressId] = useState(null)
  const [showSaveAddress, setShowSaveAddress] = useState(false)
  const [addressLabel, setAddressLabel] = useState('Home')
  const [saveMsg, setSaveMsg] = useState('')
  const [orderType, setOrderType] = useState('delivery')
  const [tableNumber, setTableNumber] = useState('')

  // Set default zone once settings (or fallback) are available
  useEffect(() => {
    if (zoneId === null && DELIVERY_ZONES.length > 0) {
      setZoneId(DELIVERY_ZONES[0].id)
    }
  }, [DELIVERY_ZONES])

  // Pre-fill table number from QR code URL param
  useEffect(() => {
    const params = new URLSearchParams(navSearch)
    const t = params.get('table')
    if (t) {
      setTableNumber(t)
      setOrderType('dine-in')
    }
  }, [navSearch])

  useEffect(() => {
    if (!user) return
    axios.get(`${API_URL}/api/addresses`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    })
      .then(res => {
        const list = res.data || []
        setSavedAddresses(list)
        const def = list.find(a => a.isDefault) || list[0]
        if (def) {
          setSelectedAddressId(def._id)
          setAddress({
            street: def.street, city: def.city,
            postalCode: def.postalCode || '', country: def.country || 'Ethiopia'
          })
          if (def.phone) setPhone(def.phone)
        }
      })
      .catch(() => {})
  }, [user])


  useEffect(() => {
    if (!user) return
    axios.post(`${API_URL}/api/orders`, { preview: true })
      .then(res => {
        setPoints(res.data.points || 0)
        if (res.data.tier) setTier(res.data.tier)
      })
      .catch(() => {})
  }, [user])
  const [address, setAddress] = useState({
    street: '',
    city: '',
    postalCode: '',
    country: 'Ethiopia'
  })

  const subtotal = getTotalCartAmount()
  const baseFee = subtotal === 0 || orderType !== 'delivery'
    ? 0
    : (DELIVERY_ZONES.find(z => z.id === zoneId)?.fee ?? DELIVERY_ZONES[0].fee)
  const freeDelivery = rewardOn && points >= 100 && subtotal > 0 && orderType === 'delivery'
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
        address: orderType === 'delivery' ? address : {},
        phone, note, zone: orderType === 'delivery' ? zoneId : 'z1',
        promoCode: promoInput, useReward: rewardOn,
        orderType, tableNumber,
        paymentId: 'manual',
        paymentStatus: 'pending'
      })

      clearCart()
      if (showSaveAddress) {
        try {
          await axios.post(`${API_URL}/api/addresses`, {
            label: addressLabel || 'Home',
            street: address.street, city: address.city,
            postalCode: address.postalCode, country: address.country,
            phone, isDefault: savedAddresses.length === 0,
          }, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } })
        } catch { /* non-fatal */ }
      }
      navigate('/order-confirm', { state: { order: response.data } })
    } catch (err) {
      console.error('Order error:', err)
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
      <div className="order-layout">
      <form onSubmit={handlePlaceOrder} className="checkout-form">
        {/* Order type selector */}
        <div className="order-type-selector">
          {[
            { value: 'delivery', label: '🛵 Delivery', desc: 'Delivered to your door' },
            { value: 'takeaway', label: '🥡 Takeaway', desc: 'Pick up at the cafe' },
            { value: 'dine-in', label: '🍽 Dine In', desc: 'Order at your table' },
          ].map(opt => (
            <div
              key={opt.value}
              className={`order-type-card ${orderType === opt.value ? 'selected' : ''}`}
              onClick={() => setOrderType(opt.value)}
            >
              <span className="ot-icon">{opt.label.split(' ')[0]}</span>
              <span className="ot-label">{opt.label.split(' ').slice(1).join(' ')}</span>
              <span className="ot-desc">{opt.desc}</span>
            </div>
          ))}
        </div>

        {/* Table number for dine-in */}
        {orderType === 'dine-in' && (
          <div className="table-number-field">
            <label>🪑 Table Number</label>
            <input
              type="text"
              placeholder="Enter your table number"
              value={tableNumber}
              onChange={e => setTableNumber(e.target.value)}
              required
              maxLength={10}
            />
          </div>
        )}

        {/* Delivery address section — only shown for delivery */}
        {orderType === 'delivery' && <h3>{t('deliveryAddress')}</h3>}
        {orderType === 'delivery' && (
          <>
            {savedAddresses.length > 0 && (
              <div className="saved-addresses">
                <p className="saved-title">📍 Your saved addresses:</p>
                <div className="saved-list">
                  {savedAddresses.map(a => (
                    <div
                      key={a._id}
                      className={`saved-card ${selectedAddressId === a._id ? 'selected' : ''}`}
                      onClick={() => {
                        setSelectedAddressId(a._id)
                        setAddress({ street: a.street, city: a.city, postalCode: a.postalCode || '', country: a.country || 'Ethiopia' })
                        if (a.phone) setPhone(a.phone)
                      }}
                    >
                      <b>{a.label}</b> {a.isDefault && <span className="default-star">★</span>}
                      <small>{a.street}, {a.city}</small>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <input type="text" placeholder={t('street')} value={address.street} onChange={(e) => setAddress({ ...address, street: e.target.value })} required />
            <input type="text" placeholder={t('city')} value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} required />
            <input type="text" placeholder={t('postal')} value={address.postalCode} onChange={(e) => setAddress({ ...address, postalCode: e.target.value })} />
            <input type="text" placeholder={t('country')} value={address.country} onChange={(e) => setAddress({ ...address, country: e.target.value })} required />
            <select value={zoneId || ''} onChange={(e) => setZoneId(e.target.value)} required>
              {DELIVERY_ZONES.map(z => (
                <option key={z.id} value={z.id}>{t('zoneLabel')}: {z.label} ({formatBirr(z.fee)})</option>
              ))}
            </select>
          </>
        )}
        <input type="tel" placeholder={t('phoneLabel')} value={phone} onChange={(e) => setPhone(e.target.value)} required={orderType !== 'dine-in'} />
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
        <div className="save-address-box">
          <label className="save-addr-check">
            <input
              type="checkbox"
              checked={showSaveAddress}
              onChange={e => setShowSaveAddress(e.target.checked)}
            />
            Save this address for next time
          </label>
          {showSaveAddress && (
            <div className="save-addr-fields">
              <input
                type="text"
                placeholder="Label (Home, Work…)"
                value={addressLabel}
                onChange={e => setAddressLabel(e.target.value)}
                maxLength={30}
              />
            </div>
          )}
        </div>
        <button type="submit" disabled={loading || overLimit}>
          {loading ? t('placing') : `${t('placeOrder')} (${formatBirr(total)})`}
        </button>
        <p className="payment-note">{t('codNote')}</p>
      </form>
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
        {orderType === 'delivery' && (
          <div className="order-total">
            <span>{t('deliveryFee')}</span> <span>{deliveryFee === 0 && freeDelivery ? 'Free (reward)' : formatBirr(deliveryFee)}</span>
          </div>
        )}
        {discount > 0 && (
          <div className="order-total"><span>{t('discount')}</span> <span>-{formatBirr(discount)}</span></div>
        )}
        {tier && tier.discountPercent > 0 && (
          <div className="order-total" style={{ color: '#2e7d4f' }}>
            <span>{tier.name} member ({tier.discountPercent}% off)</span>
            <span>-{formatBirr(tier.discount || 0)}</span>
          </div>
        )}
        <div className="order-total" style={{marginBottom:4}}>
          <span>Order type</span>
          <span style={{textTransform:'capitalize', fontWeight:600}}>
            {orderType === 'dine-in' ? `🍽 Dine In${tableNumber ? ` — Table ${tableNumber}` : ''}` : orderType === 'takeaway' ? '🥡 Takeaway' : '🛵 Delivery'}
          </span>
        </div>
        <div className="order-total final">
          <span>{t('total')}</span> <span>{formatBirr(total)}</span>
        </div>
      </div>
      </div>{/* end order-layout */}
    </div>
  )
}

export default Order