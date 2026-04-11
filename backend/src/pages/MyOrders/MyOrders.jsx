import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import './MyOrders.css';

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { token } = useAuth();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/orders/my-orders', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setOrders(res.data);
      } catch (err) {
        console.error('Failed to fetch orders', err);
      } finally {
        setLoading(false);
      }
    };
    if (token) fetchOrders();
  }, [token]);

  const getStatusBadge = (status) => {
    const statusMap = {
      pending: '🟡 Pending',
      confirmed: '🔵 Confirmed',
      preparing: '🟠 Preparing',
      'out for delivery': '🟢 Out for Delivery',
      delivered: '✅ Delivered',
      cancelled: '🔴 Cancelled'
    };
    return statusMap[status] || status;
  };

  if (!token) return <div className="my-orders">Please log in to view your orders.</div>;
  if (loading) return <div className="my-orders">Loading...</div>;
  if (orders.length === 0) return <div className="my-orders">You have no orders yet.</div>;

  return (
    <div className="my-orders">
      <h2>My Orders</h2>
      <div className="orders-list">
        {orders.map(order => (
          <div key={order._id} className="order-card">
            <div className="order-header">
              <span className="order-id">Order #{order._id.slice(-6)}</span>
              <span className="order-date">{new Date(order.createdAt).toLocaleDateString()}</span>
            </div>
            <div className="order-items">
              {order.items.map((item, idx) => (
                <div key={idx} className="order-item">
                  <span>{item.name} x{item.quantity}</span>
                  <span>${item.price * item.quantity}</span>
                </div>
              ))}
            </div>
            <div className="order-footer">
              <span className="order-total">Total: ${order.totalAmount}</span>
              <span className={`order-status status-${order.status}`}>
                {getStatusBadge(order.status)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MyOrders;