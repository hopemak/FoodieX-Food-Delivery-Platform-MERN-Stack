import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import './MyOrders.css';
import { formatBirr, API_URL } from '../../config';
import { useLang } from '../../i18n/LanguageContext';
import usePageTitle from '../../hooks/usePageTitle';
import { StoreContext } from '../../context/StoreContext';

const Skeleton = () => (
  <div className="order-card skeleton-card">
    <div className="skeleton-line wide" />
    <div className="skeleton-line" />
    <div className="skeleton-line short" />
  </div>
)

const formatCountdown = (ms) => {
  if (ms <= 0) return 'Arriving now'
  const m = Math.floor(ms / 60000)
  const s = Math.floor((ms % 60000) / 1000)
  return m > 0 ? `${m} min ${String(s).padStart(2, '0')}s` : `${s}s`
}

const MyOrders = () => {
  usePageTitle("My Orders");
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [points, setPoints] = useState(null);
  const [tier, setTier] = useState(null);
  const [cancelling, setCancelling] = useState(null);
  const [ratingOrder, setRatingOrder] = useState(null);   // order being rated
  const [rateForm, setRateForm] = useState({ deliverySpeed: 5, packaging: 5, overall: 5, comment: '' });
  const [rateMsg, setRateMsg] = useState('');
  const [rateLoading, setRateLoading] = useState(false);
  const [ratedOrders, setRatedOrders] = useState([]);     // orderIds already rated
  const [now, setNow] = useState(Date.now());
  const { token } = useAuth();
  const { t } = useLang();
  const { food_list, setCartItems } = useContext(StoreContext);
  const navigate = useNavigate();

  useEffect(() => {
    const tick = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(tick)
  }, [])

  const handleReorder = (order) => {
    const newCart = {};
    let matched = 0;
    order.items.forEach(orderItem => {
      const found = food_list.find(f =>
        f._id === orderItem.foodId ||
        f.name.toLowerCase() === orderItem.name.toLowerCase()
      );
      if (found) {
        newCart[found._id] = (newCart[found._id] || 0) + orderItem.quantity;
        matched++;
      }
    });
    if (matched === 0) {
      alert('These items are no longer on the menu.');
      return;
    }
    setCartItems(newCart);
    navigate('/cart');
  };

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
      try {
        const t = await axios.get(`${API_URL}/api/orders/tier`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setTier(t.data);
      } catch { /* tier optional */ }
    } catch (err) {
      console.error('Failed to fetch orders', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) return;
    fetchOrders();

    // SSE for real-time status push (using fetch to send auth header)
    let controller = new AbortController();
    const connectSSE = async () => {
      try {
        const response = await fetch(`${API_URL}/api/orders/stream`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });
        if (!response.ok || !response.body) return;
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n\n');
          buffer = lines.pop();
          for (const chunk of lines) {
            const dataLine = chunk.split('\n').find(l => l.startsWith('data: '));
            if (!dataLine) continue;
            try {
              const data = JSON.parse(dataLine.slice(6));
              if (data.orderId) {
                setOrders(prev => prev.map(o => {
                  if (o._id !== data.orderId) return o;
                  const next = { ...o };
                  if (data.status) next.status = data.status;
                  if (data.eta) {
                    next.etaMinutes = data.eta.minutes;
                    next.etaSetAt = data.eta.setAt;
                  }
                  return next;
                }));
              }
            } catch {}
          }
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          // Reconnect after 5s on network error
          setTimeout(connectSSE, 5000);
        }
      }
    };
    connectSSE();

    // Fallback poll every 60s (much less frequent than before)
    const timer = setInterval(fetchOrders, 60000);
    return () => {
      clearInterval(timer);
      controller.abort();
    };
  }, [token]);

  const [calledBill, setCalledBill] = useState([])

  const handleCallBill = async (orderId) => {
    try {
      await axios.patch(`${API_URL}/api/waiter/orders/${orderId}/bill`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setCalledBill(prev => [...prev, orderId])
    } catch {
      alert('Could not send bill request. Please ask your waiter.')
    }
  }

  const handleCancel = async (orderId) => {    if (!window.confirm('Are you sure you want to cancel this order?')) return;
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

  const downloadReceipt = (order) => {
    const esc = (s) => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
    const rows = order.items.map(it =>
      `<tr>
        <td style="padding:6px 0;border-bottom:1px dashed #ddd">${esc(it.name)}</td>
        <td style="text-align:center;padding:6px 8px;border-bottom:1px dashed #ddd">×${it.quantity}</td>
        <td style="text-align:right;padding:6px 0;border-bottom:1px dashed #ddd">${it.price * it.quantity} Birr</td>
      </tr>`
    ).join('')
    const addr = order.address
      ? [order.address.street, order.address.city, order.address.postalCode, order.address.country].filter(Boolean).join(', ')
      : ''
    const html = `<!DOCTYPE html><html><head><title>Receipt #${esc(order._id.slice(-6))}</title>
    <style>
      body{font-family:Arial,sans-serif;max-width:420px;margin:30px auto;color:#222;font-size:14px}
      h2{text-align:center;margin:0 0 4px;font-size:20px}
      .sub{text-align:center;color:#666;margin:0 0 16px;font-size:13px}
      hr{border:none;border-top:1px dashed #ccc;margin:12px 0}
      table{width:100%;border-collapse:collapse}
      .total{font-size:17px;font-weight:bold;text-align:right;margin-top:10px}
      .footer{margin-top:20px;text-align:center;color:#888;font-size:12px}
      @media print{body{margin:0}}
    </style></head><body>
    <h2>🍽 Woliso Lewi Cafe</h2>
    <p class="sub">Order Receipt</p>
    <hr>
    <p><b>Order #${esc(order._id.slice(-6).toUpperCase())}</b></p>
    <p>Date: ${new Date(order.createdAt).toLocaleString()}</p>
    ${addr ? `<p>Address: ${esc(addr)}</p>` : ''}
    ${order.phone ? `<p>Phone: ${esc(order.phone)}</p>` : ''}
    <hr>
    <table>${rows}</table>
    ${order.discount > 0 ? `<p style="text-align:right;color:green">Discount: -${order.discount} Birr</p>` : ''}
    ${order.deliveryFee ? `<p style="text-align:right">Delivery: ${order.deliveryFee} Birr</p>` : ''}
    <p class="total">Total: ${order.totalAmount} Birr</p>
    <p style="text-align:right;font-size:13px">Payment: Cash on delivery</p>
    <hr>
    <p class="footer">Thank you for your order!<br>Visit us again at Woliso Lewi Cafe</p>
    </body></html>`

    const w = window.open('', '_blank', 'width=480,height=700')
    if (!w) { alert('Allow pop-ups to download your receipt'); return }
    w.document.write(html)
    w.document.close()
    w.focus()
    setTimeout(() => w.print(), 400)
  };

  useEffect(() => {
    if (!token || orders.length === 0) return
    const delivered = orders.filter(o => o.status === 'delivered')
    if (delivered.length === 0) return
    Promise.all(
      delivered.map(o =>
        axios.get(`${API_URL}/api/service-ratings/can/${o._id}`, {
          headers: { Authorization: `Bearer ${token}` }
        }).then(res => ({ id: o._id, canRate: res.data.canRate, alreadyRated: res.data.alreadyRated }))
          .catch(() => ({ id: o._id, canRate: false, alreadyRated: true }))
      )
    ).then(results => {
      setRatedOrders(results.filter(r => r.alreadyRated).map(r => r.id))
    })
  }, [token, orders])

  const submitRating = async (e) => {
    e.preventDefault()
    setRateLoading(true)
    setRateMsg('')
    try {
      await axios.post(`${API_URL}/api/service-ratings`, {
        orderId: ratingOrder._id,
        ...rateForm,
      }, { headers: { Authorization: `Bearer ${token}` } })
      setRatedOrders(prev => [...prev, ratingOrder._id])
      setRatingOrder(null)
      setRateForm({ deliverySpeed: 5, packaging: 5, overall: 5, comment: '' })
    } catch (err) {
      setRateMsg(err.response?.data?.message || 'Failed to submit rating')
    } finally {
      setRateLoading(false)
    }
  }

  const getStatusBadge = (status, orderType) => {
    const map = {
      pending: '🟡', confirmed: '🔵', preparing: '🟠',
      'out for delivery': '🟢', delivered: '✅', cancelled: '🔴'
    }
    const emoji = map[status] || ''
    // Use friendlier label for dine-in "out for delivery"
    let label = t('status_' + status) || status
    if (orderType === 'dine-in' && status === 'out for delivery') label = 'Ready — being served'
    if (orderType === 'takeaway' && status === 'out for delivery') label = 'Ready for pickup'
    return `${emoji} ${label}`
  }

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

      {tier && (
        <div className={`tier-banner tier-${tier.tier?.toLowerCase()}`}>
          <span className="tier-icon">
            {tier.tier === 'Gold' ? '🥇' : tier.tier === 'Silver' ? '🥈' : '🥉'}
          </span>
          <div className="tier-info">
            <strong>{tier.tier} Member</strong>
            {tier.discountPercent > 0 && (
              <span> · {tier.discountPercent}% off every order</span>
            )}
            {tier.pointsToNext > 0 && (
              <span className="tier-next"> · {tier.pointsToNext} points to {tier.tier === 'Bronze' ? 'Silver' : 'Gold'}</span>
            )}
            {tier.tier === 'Gold' && <span> · Maximum tier reached 🎉</span>}
          </div>
          <div className="tier-bar-wrap">
            <div
              className="tier-bar"
              style={{
                width: tier.tier === 'Gold'
                  ? '100%'
                  : `${Math.min(100, Math.round(((tier.points - (tier.tier === 'Silver' ? 50 : 0)) / (tier.nextTierAt - (tier.tier === 'Silver' ? 50 : 0))) * 100))}%`
              }}
            />
          </div>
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

              {order.etaMinutes && order.etaSetAt && !['delivered', 'cancelled'].includes(order.status) && (() => {
                const target = new Date(order.etaSetAt).getTime() + order.etaMinutes * 60000
                const remaining = target - now
                return (
                  <div className={`eta-banner ${remaining <= 0 ? 'arrived' : ''}`}>
                    <span className="eta-icon">🛵</span>
                    <span className="eta-text">
                      {remaining > 0
                        ? <>Arriving in <b>{formatCountdown(remaining)}</b></>
                        : <>Should be arriving any moment now</>}
                    </span>
                  </div>
                )
              })()}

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
                  {['pending','confirmed','preparing','out for delivery','delivered'].map((s, i, arr) => {
                    const label = order.orderType === 'dine-in' && s === 'out for delivery'
                      ? 'Being served'
                      : order.orderType === 'takeaway' && s === 'out for delivery'
                      ? 'Ready'
                      : t('status_' + s)
                    return (
                      <div key={s} className={`track-step ${arr.indexOf(order.status) >= i ? 'done' : ''}`}>
                        <span className="dot-step"></span>
                        <small>{label}</small>
                      </div>
                    )
                  })}
                </div>
              )}

              <div className="order-footer">
                <span className="order-total">{t('total')}: {formatBirr(order.totalAmount)}</span>
                <div className="order-footer-right">
                  <span className={`order-status status-${order.status.replace(/ /g, '-')}`}>
                    {getStatusBadge(order.status, order.orderType)}
                  </span>
                  {order.status === 'delivered' && (
                    <button className="reorder-btn" onClick={() => handleReorder(order)}>
                      🔁 Order Again
                    </button>
                  )}
                  {order.status === 'delivered' && !ratedOrders.includes(order._id) && (
                    <button className="rate-btn" onClick={() => { setRatingOrder(order); setRateMsg('') }}>
                      ⭐ Rate Delivery
                    </button>
                  )}
                  {(order.status === 'delivered' || order.status === 'cancelled') && (
                    <button className="receipt-btn" onClick={() => downloadReceipt(order)}>
                      🧾 Receipt
                    </button>
                  )}
                  {order.status === 'pending' && (
                    <button
                      className="cancel-btn"
                      onClick={() => handleCancel(order._id)}
                      disabled={cancelling === order._id}
                    >
                      {cancelling === order._id ? 'Cancelling…' : 'Cancel Order'}
                    </button>
                  )}
                  {order.orderType === 'dine-in' &&
                   ['confirmed','preparing','out for delivery'].includes(order.status) && (
                    <button
                      className={`bill-btn ${calledBill.includes(order._id) ? 'called' : ''}`}
                      onClick={() => handleCallBill(order._id)}
                      disabled={calledBill.includes(order._id)}
                    >
                      {calledBill.includes(order._id) ? '🧾 Bill Requested' : '🧾 Call the Bill'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {ratingOrder && (
        <div className="rate-overlay" onClick={(e) => e.target === e.currentTarget && setRatingOrder(null)}>
          <div className="rate-box">
            <div className="rate-head">
              <h3>Rate your delivery</h3>
              <button className="rate-close" onClick={() => setRatingOrder(null)}>✕</button>
            </div>
            <p className="rate-sub">Order #{ratingOrder._id.slice(-6).toUpperCase()}</p>
            <form onSubmit={submitRating} className="rate-form">
              {[
                { key: 'deliverySpeed', label: '🛵 Delivery speed' },
                { key: 'packaging', label: '📦 Packaging' },
                { key: 'overall', label: '⭐ Overall experience' },
              ].map(({ key, label }) => (
                <div key={key} className="rate-row">
                  <span>{label}</span>
                  <div className="star-picker">
                    {[1, 2, 3, 4, 5].map(n => (
                      <button
                        key={n}
                        type="button"
                        className={rateForm[key] >= n ? 'star on' : 'star'}
                        onClick={() => setRateForm(prev => ({ ...prev, [key]: n }))}
                        aria-label={`${n} stars`}
                      >★</button>
                    ))}
                  </div>
                </div>
              ))}
              <textarea
                rows="3"
                maxLength="500"
                placeholder="Anything to add? (optional)"
                value={rateForm.comment}
                onChange={(e) => setRateForm(prev => ({ ...prev, comment: e.target.value }))}
              />
              {rateMsg && <p className="rate-err">{rateMsg}</p>}
              <button type="submit" disabled={rateLoading} className="rate-submit">
                {rateLoading ? 'Submitting…' : 'Submit Rating'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyOrders;
