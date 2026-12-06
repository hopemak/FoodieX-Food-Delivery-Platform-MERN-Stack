import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import './MyOrders.css';
import { formatBirr, API_URL } from '../../config';
import { useLang } from '../../i18n/LanguageContext';
import usePageTitle from '../../hooks/usePageTitle';

const Skeleton = () => (
  <div className="order-card skeleton-card">
    <div className="skeleton-line wide" />
    <div className="skeleton-line" />
    <div className="skeleton-line short" />
  </div>
)

const MyOrders = () => {
  usePageTitle("My Orders");
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [points, setPoints] = useState(null);
  const [cancelling, setCancelling] = useState(null);
  const { token } = useAuth();
  const { t } = useLang();

  const fetchOrders = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/orders/my-orders`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOrders(res.data);
      try {
        const p = await axios.post(`${API_URL}/api/orders`, { preview: true }, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setPoints(p.data.points ?? 0);
      } catch { /* points optional */ }
    } catch (err) {
      console.error('Failed to fetch orders', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchOrders();
      const timer = setInterval(fetchOrders, 15000);
      return () => clearInterval(timer);
    }
  }, [token]);

  const handleCancel = async (orderId) => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    setCancelling(orderId);
    try {
      await axios.patch(`${API_URL}/api/orders/${orderId}/cancel`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      await fetchOrders();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not cancel order.');
    } finally {
      setCancelling(null);
    }
  };

  const getStatusBadge = (status) => {
    const map = {
      pending: '🟡', confirmed: '🔵', preparing: '🟠',
      'out for delivery': '🟢', delivered: '✅', cancelled: '🔴'
    };
    const emoji = map[status] || '';
    const label = t('status_' + status) || status;
    return `${emoji} ${label}`;
  };

  if (!token) return (
    <div className="my-orders">
      <div className="orders-empty">
        <span>🔐</span>
        <p>Please sign in to view your orders.</p>
      </div>
    </div>
  );

  return (
    <div className="my-orders">
      <h2>{t('myOrders')}</h2>

      {points !== null && (
        <div className="points-banner">
          ⭐ {t('rewardPoints')}: <strong>{points}</strong> — {t('rewardHint')}
        </div>
      )}

      {loading && (
        <div className="orders-list">
          <Skeleton /><Skeleton /><Skeleton />
        </div>
      )}

      {!loading && orders.length === 0 && (
        <div className="orders-empty">
          <span>🧾</span>
          <p>You have no orders yet. Place your first order!</p>
        </div>
      )}

      {!loading && (
        <div className="orders-list">
          {orders.map(order => (
            <div key={order._id} className="order-card">
              <div className="order-header">
                <span className="order-id">{t('order')} #{order._id.slice(-6).toUpperCase()}</span>
                <span className="order-date">{new Date(order.createdAt).toLocaleDateString()}</span>
              </div>

              <div className="order-items">
                {order.items.map((item, idx) => (
                  <div key={idx} className="order-item">
                    <span>{item.name} ×{item.quantity}</span>
                    <span>{formatBirr(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>

              {order.status !== 'cancelled' && (
                <div className="order-track">
                  {['pending','confirmed','preparing','out for delivery','delivered'].map((s, i, arr) => (
                    <div key={s} className={`track-step ${arr.indexOf(order.status) >= i ? 'done' : ''}`}>
                      <span className="dot-step"></span>
                      <small>{t('status_' + s)}</small>
                    </div>
                  ))}
                </div>
              )}

              <div className="order-footer">
                <span className="order-total">{t('total')}: {formatBirr(order.totalAmount)}</span>
                <div className="order-footer-right">
                  <span className={`order-status status-${order.status.replace(/ /g, '-')}`}>
                    {getStatusBadge(order.status)}
                  </span>
                  {order.status === 'pending' && (
                    <button
                      className="cancel-btn"
                      onClick={() => handleCancel(order._id)}
                      disabled={cancelling === order._id}
                    >
                      {cancelling === order._id ? 'Cancelling…' : 'Cancel Order'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrders;
