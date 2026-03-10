import React, { useState, useEffect } from 'react'
import './Order.css'
import axios from 'axios'
import { useAuth } from '../../context/AuthContext'

const Order = ({ url = 'http://localhost:5000' }) => {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const { token } = useAuth()

  useEffect(() => {
    const fetchOrders = async () => {
      if (!token) {
        setLoading(false)
        return
      }
      try {
        const res = await axios.get(`${url}/api/orders/admin`, {
          headers: { Authorization: `Bearer ${token}` }
        })
        setOrders(res.data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchOrders()
  }, [token])

  const updateStatus = async (orderId, newStatus) => {
    try {
      await axios.patch(`${url}/api/orders/${orderId}/status`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      // Refresh list
      const res = await axios.get(`${url}/api/orders/admin`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setOrders(res.data)
    } catch (err) {
      alert('Failed to update status')
    }
  }

  if (!token) return <div>Please log in as admin</div>
  if (loading) return <div>Loading...</div>
  if (orders.length === 0) return <div>No orders</div>

  return (
    <div className="order add">
      <h3>Orders</h3>
      {orders.map(order => (
        <div key={order._id} className="order-item">
          <p>Order #{order._id.slice(-6)}</p>
          <p>Customer: {order.user?.name || 'Unknown'}</p>
          <p>Total: ${order.totalAmount}</p>
          <p>Status: {order.status}</p>
          <select value={order.status} onChange={e => updateStatus(order._id, e.target.value)}>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="delivered">Delivered</option>
          </select>
        </div>
      ))}
    </div>
  )
}

export default Order