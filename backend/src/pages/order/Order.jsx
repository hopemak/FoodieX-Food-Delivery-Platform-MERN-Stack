import React, { useContext, useState } from 'react'
import './Order.css'
import { StoreContext } from '../../context/StoreContext'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

const Order = () => {
  const { cartItems, food_list, getTotalCartAmount, clearCart } = useContext(StoreContext)
  const { user, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [address, setAddress] = useState({
    street: '',
    city: '',
    postalCode: '',
    country: ''
  })

  const subtotal = getTotalCartAmount()
  const deliveryFee = subtotal === 0 ? 0 : 2
  const total = subtotal + deliveryFee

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

      const response = await axios.post('http://localhost:5000/api/orders', {
        items: orderItems,
        totalAmount: total,
        address,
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
      <h2>Checkout</h2>
      <div className="order-summary">
        <h3>Order Summary</h3>
        {food_list
          .filter(item => cartItems[item._id] > 0)
          .map(item => (
            <div key={item._id} className="order-item">
              <span>{item.name} x{cartItems[item._id]}</span>
              <span>${(item.price * cartItems[item._id]).toFixed(2)}</span>
            </div>
          ))}
        <hr />
        <div className="order-total">
          <span>Subtotal</span> <span>${subtotal.toFixed(2)}</span>
        </div>
        <div className="order-total">
          <span>Delivery Fee</span> <span>${deliveryFee.toFixed(2)}</span>
        </div>
        <div className="order-total final">
          <span>Total</span> <span>${total.toFixed(2)}</span>
        </div>
      </div>

      <form onSubmit={handlePlaceOrder} className="checkout-form">
        <h3>Delivery Address</h3>
        <input
          type="text"
          placeholder="Street"
          value={address.street}
          onChange={(e) => setAddress({ ...address, street: e.target.value })}
          required
        />
        <input
          type="text"
          placeholder="City"
          value={address.city}
          onChange={(e) => setAddress({ ...address, city: e.target.value })}
          required
        />
        <input
          type="text"
          placeholder="Postal Code"
          value={address.postalCode}
          onChange={(e) => setAddress({ ...address, postalCode: e.target.value })}
          required
        />
        <input
          type="text"
          placeholder="Country"
          value={address.country}
          onChange={(e) => setAddress({ ...address, country: e.target.value })}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? 'Placing Order...' : `Place Order ($${total.toFixed(2)})`}
        </button>
        <p className="payment-note">Payment will be collected on delivery.</p>
      </form>
    </div>
  )
}

export default Order