import React, { useState, useEffect, useRef } from 'react'
import axios from 'axios'
import { API_URL, formatBirr } from '../../config'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import './Waiter.css'

const statusColor = {
  pending: '#c8964b', confirmed: '#3b7ddd',
  preparing: '#e07b39', 'out for delivery': '#3aa76d',
}

const Waiter = () => {
  const { user, token } = useAuth()
  const navigate = useNavigate()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [serving, setServing] = useState(null)
  const [confirming, setConfirming] = useState(null)
  const [billAlerts, setBillAlerts] = useState([])
  const controllerRef = useRef(null)

  // Guard — only waiters and admins
  useEffect(() => {
    if (!user) { navigate('/?login=1'); return }
    if (!user.isWaiter && !user.isAdmin) { navigate('/'); return }
  }, [user])

  const fetchOrders = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/waiter/orders`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setOrders(res.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  // SSE for live updates (kitchen stream is open)
  useEffect(() => {
    if (!token) return
    fetchOrders()

    const connect = async () => {
      controllerRef.current = new AbortController()
      try {
        const res = await fetch(`${API_URL}/api/orders/kitchen/stream`, {
          signal: controllerRef.current.signal,
        })
        if (!res.ok || !res.body) return
        const reader = res.body.getReader()
        const decoder = new TextDecoder()
        let buffer = ''
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          buffer += decoder.decode(value, { stream: true })
          const chunks = buffer.split('\n\n')
          buffer = chunks.pop()
          for (const chunk of chunks) {
            const line = chunk.split('\n').find(l => l.startsWith('data: '))
            if (!line) continue
            try {
              const msg = JSON.parse(line.slice(6))
              if (msg.type === 'update' || msg.type === 'new' || msg.type === 'init') {
                fetchOrders()
              } else if (msg.type === 'bill') {
                setBillAlerts(prev => [...prev, msg.orderId])
                fetchOrders()
              }
            } catch {}
          }
        }
      } catch (err) {
        if (err.name !== 'AbortError') setTimeout(connect, 4000)
      }
    }
    connect()
    return () => controllerRef.current?.abort()
  }, [token])

  const confirmOrder = async (id) => {
    setConfirming(id)
    try {
      await axios.patch(`${API_URL}/api/waiter/orders/${id}/confirm`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      })
      fetchOrders()
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to confirm order')
    } finally {
      setConfirming(null)
    }
  }

  const markServed = async (id) => {
    setServing(id)
    try {
      await axios.patch(`${API_URL}/api/waiter/orders/${id}/served`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      })
      fetchOrders()
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to mark served')
    } finally {
      setServing(null)
    }
  }

  const pendingCount = orders.filter(o => o.status === 'pending').length
  const billCount    = billAlerts.length

  const dineInOrders = orders.filter(o => o.orderType === 'dine-in')
  const otherOrders  = orders.filter(o => o.orderType !== 'dine-in')

  return (
    <div className="waiter-page">
      <div className="waiter-header">
        <h2>🍽 Waiter Dashboard</h2>
        <div style={{ display:'flex', gap:10, alignItems:'center' }}>
          {pendingCount > 0 && (
            <span className="waiter-alert-badge">🔔 {pendingCount} new order{pendingCount > 1 ? 's' : ''}</span>
          )}
          {billCount > 0 && (
            <span className="waiter-bill-badge">🧾 {billCount} bill request{billCount > 1 ? 's' : ''}</span>
          )}
          <span className="waiter-count">{orders.length} active</span>
        </div>
      </div>

      {loading && <div className="waiter-loading">Loading orders…</div>}

      {!loading && orders.length === 0 && (
        <div className="waiter-empty">
          <span>🧑‍🍳</span>
          <p>No active dine-in orders right now</p>
          <small>New orders will appear instantly</small>
        </div>
      )}

      {dineInOrders.length > 0 && (
        <>
          <h3 className="waiter-section-title">🪑 Dine-In Tables</h3>
          <div className="waiter-grid">
            {dineInOrders.map(order => (
              <div key={order._id} className="waiter-card">
                <div className="waiter-card-top">
                  <span className="waiter-table">Table {order.tableNumber || '?'}</span>
                  <span
                    className="waiter-status"
                    style={{ background: statusColor[order.status] || '#888' }}
                  >
                    {order.status}
                  </span>
                </div>

                <ul className="waiter-items">
                  {(order.items || []).map((it, i) => (
                    <li key={i}>
                      <span className="wi-qty">×{it.quantity}</span>
                      <span className="wi-name">{it.name}</span>
                      <span className="wi-price">{formatBirr(it.price * it.quantity)}</span>
                    </li>
                  ))}
                </ul>

                {order.note && <p className="waiter-note">📝 {order.note}</p>}

                <div className="waiter-footer">
                  <span className="waiter-total">{formatBirr(order.totalAmount)}</span>
                  <div style={{ display:'flex', gap:8, flexWrap:'wrap', alignItems:'center' }}>
                    {(order.billRequested || billAlerts.includes(order._id)) && (
                      <span className="bill-badge">🧾 Bill Requested</span>
                    )}
                    {order.status === 'pending' && (
                      <button
                        className="waiter-confirm-btn"
                        onClick={() => confirmOrder(order._id)}
                        disabled={confirming === order._id}
                      >
                        {confirming === order._id ? 'Confirming…' : '✅ Confirm Order'}
                      </button>
                    )}
                    {order.status === 'out for delivery' && (
                      <button
                        className="waiter-serve-btn"
                        onClick={() => markServed(order._id)}
                        disabled={serving === order._id}
                      >
                        {serving === order._id ? 'Marking…' : '🍽 Served'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {otherOrders.length > 0 && (
        <>
          <h3 className="waiter-section-title">🥡 Takeaway / Delivery</h3>
          <div className="waiter-grid">
            {otherOrders.map(order => (
              <div key={order._id} className="waiter-card takeaway">
                <div className="waiter-card-top">
                  <span className="waiter-table">
                    {order.orderType === 'takeaway' ? '🥡 Takeaway' : '🛵 Delivery'}
                    {' '}#{order._id.slice(-4).toUpperCase()}
                  </span>
                  <span
                    className="waiter-status"
                    style={{ background: statusColor[order.status] || '#888' }}
                  >
                    {order.status}
                  </span>
                </div>
                <ul className="waiter-items">
                  {(order.items || []).map((it, i) => (
                    <li key={i}>
                      <span className="wi-qty">×{it.quantity}</span>
                      <span className="wi-name">{it.name}</span>
                    </li>
                  ))}
                </ul>
                <div className="waiter-footer">
                  <span className="waiter-total">{formatBirr(order.totalAmount)}</span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export default Waiter
