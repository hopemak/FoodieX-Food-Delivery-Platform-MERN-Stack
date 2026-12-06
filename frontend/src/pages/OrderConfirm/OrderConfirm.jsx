import React from 'react'
import './OrderConfirm.css'
import { useNavigate, useLocation } from 'react-router-dom'
import { formatBirr } from '../../config'

const OrderConfirm = () => {
  const navigate = useNavigate()
  const { state } = useLocation()
  const order = state?.order

  return (
    <div className="confirm-page">
      <div className="confirm-card">
        <div className="confirm-icon">✅</div>
        <h2>Order Placed!</h2>
        <p className="confirm-sub">Thank you! Your order has been received and is pending confirmation.</p>

        {order && (
          <div className="confirm-details">
            <div className="confirm-row">
              <span>Order ID</span>
              <strong>#{order._id?.slice(-6).toUpperCase()}</strong>
            </div>
            <div className="confirm-row">
              <span>Total</span>
              <strong>{formatBirr(order.totalAmount)}</strong>
            </div>
            <div className="confirm-row">
              <span>Payment</span>
              <strong>Cash on Delivery</strong>
            </div>
            <div className="confirm-row">
              <span>Status</span>
              <span className="confirm-status">🟡 Pending</span>
            </div>
          </div>
        )}

        <div className="confirm-steps">
          <div className="confirm-step done"><span>📋</span><p>Order Received</p></div>
          <div className="confirm-step"><span>👨‍🍳</span><p>Preparing</p></div>
          <div className="confirm-step"><span>🛵</span><p>On the Way</p></div>
          <div className="confirm-step"><span>🏠</span><p>Delivered</p></div>
        </div>

        <p className="confirm-note">We will update your order status in real time. You can track it in <strong>My Orders</strong>.</p>

        <div className="confirm-actions">
          <button className="confirm-btn-primary" onClick={() => navigate('/my-orders')}>Track My Order</button>
          <button className="confirm-btn-secondary" onClick={() => navigate('/')}>Back to Menu</button>
        </div>
      </div>
    </div>
  )
}

export default OrderConfirm
