import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import './MyOrders.css';
import { formatBirr, API_URL } from '../../config';
import { useLang } from '../../i18n/LanguageContext';

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [points, setPoints] = useState(null);
  const { token } = useAuth();
  const { t } = useLang();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/orders/my-orders`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setOrders(res.data);
        try {
          const p = await axios.post(`${API_URL}/api/orders`, { preview: true }, { headers: { Authorization: `Bearer ${token}` } });
          setPoints(p.data.points ?? 0);
        } catch { /* points are optional */ }
      } catch (err) {
        console.error('Failed to fetch orders', err);
      } finally {
        setLoading(false);
      }
    };
    if (token) fetchOrders();
    // refresh every 15 seconds so customers see new statuses
    const timer = token ? setInterval(fetchOrders, 15000) : null;
    return () => { if (timer) clearInterval(timer); };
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
    return statusMap[status] ? statusMap[status].split(' ')[0] + ' ' + t('status_' + status) : status;
  };

  if (!token) return <div className="my-orders">Please log in to view your orders.</div>;
  if (loading) return <div className="my-orders">Loading...</div>;
  if (orders.length === 0) return <div className="my-orders">You have no orders yet.</div>;

  return (
    <div className="my-orders">
      <h2>{t('myOrders')}</h2>
      {points !== null && (
        <p className="points-banner">⭐ {t('rewardPoints')}: <b>{points}</b> — {t('rewardHint')}</p>
      )}
      <div className="orders-list">
        {orders.map(order => (
          <div key={order._id} className="order-card">
            <div className="order-header">
              <span className="order-id">{t('order')} #{order._id.slice(-6)}</span>
              <span className="order-date">{new Date(order.createdAt).toLocaleDateString()}</span>
            </div>
            <div className="order-items">
              {order.items.map((item, idx) => (
                <div key={idx} className="order-item">
                  <span>{item.name} x{item.quantity}</span>
                  <span>{formatBirr(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>
            {order.status !== 'cancelled' && (
              <div className="order-track">
                {['pending', 'confirmed', 'preparing', 'out for delivery', 'delivered'].map((s, i, arr) => (
                  <div key={s} className={`track-step ${arr.indexOf(order.status) >= i ? 'done' : ''}`}>
                    <span className="dot-step"></span>
                    <small>{t('status_' + s)}</small>
                  </div>
                ))}
              </div>
            )}
            <div className="order-footer">
              <span className="order-total">{t('total')}: {formatBirr(order.totalAmount)}</span>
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