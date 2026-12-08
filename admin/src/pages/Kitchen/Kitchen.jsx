import React, { useState, useEffect, useRef } from 'react'
import { API_URL } from '../../config'
import './Kitchen.css'

const KITCHEN_PIN = "1234" // chef enters this to unlock

const statusLabel = { pending: "New", confirmed: "Confirmed", preparing: "Preparing" }
const statusColor = { pending: "#c8964b", confirmed: "#3b7ddd", preparing: "#e07b39" }

const OrderCard = ({ order, billAlert, onMarkPreparing, onMarkDone }) => {
  const [elapsed, setElapsed] = useState(0)
  useEffect(() => {
    const start = new Date(order.createdAt).getTime()
    const tick = setInterval(() => setElapsed(Math.floor((Date.now() - start) / 60000)), 1000)
    return () => clearInterval(tick)
  }, [order.createdAt])

  const isUrgent = elapsed >= 15 && order.status !== "preparing"

  return (
    <div className={`kds-card ${isUrgent ? 'urgent' : ''}`} style={{ borderTopColor: statusColor[order.status] }}>
      <div className="kds-card-header">
        <span className="kds-ticket">
          {order.orderType === 'dine-in'
            ? `🍽 Table ${order.tableNumber || '?'}`
            : order.orderType === 'takeaway'
            ? '🥡 Takeaway'
            : `🛵 #${String(order._id).slice(-4).toUpperCase()}`}
        </span>
        <span className="kds-time" style={{ color: isUrgent ? '#c0392b' : '#9a826a' }}>
          {elapsed}m {isUrgent ? '⚠️' : ''}
        </span>
      </div>

      <div className="kds-status" style={{ background: statusColor[order.status] }}>
        {statusLabel[order.status] || order.status}
      </div>

      <ul className="kds-items">
        {(order.items || []).map((it, i) => (
          <li key={i} className="kds-item">
            <span className="kds-qty">×{it.quantity}</span>
            <span className="kds-name">{it.name}</span>
          </li>
        ))}
      </ul>

      {order.note && (
        <div className="kds-note">📝 {order.note}</div>
      )}

      {billAlert && (
        <div className="kds-bill-alert">🧾 Customer requesting bill!</div>
      )}

      <div className="kds-actions">
        {order.status === 'pending' || order.status === 'confirmed' ? (
          <button className="kds-btn start" onClick={() => onMarkPreparing(order._id)}>
            👨‍🍳 Start Preparing
          </button>
        ) : (
          <button className="kds-btn done" onClick={() => onMarkDone(order._id)}>
            ✅ Ready
          </button>
        )}
      </div>
    </div>
  )
}

const Kitchen = () => {
  const [pin, setPin] = useState('')
  const [unlocked, setUnlocked] = useState(false)
  const [pinError, setPinError] = useState(false)
  const [orders, setOrders] = useState([])
  const [connected, setConnected] = useState(false)
  const [billAlerts, setBillAlerts] = useState({}) // orderId → true when bill requested
  const controllerRef = useRef(null)

  const unlock = (e) => {
    e.preventDefault()
    if (pin === KITCHEN_PIN) { setUnlocked(true); setPinError(false) }
    else { setPinError(true); setPin('') }
  }

  // Connect to SSE kitchen stream
  useEffect(() => {
    if (!unlocked) return

    const connect = async () => {
      controllerRef.current = new AbortController()
      try {
        const res = await fetch(`${API_URL}/api/orders/kitchen/stream`, {
          signal: controllerRef.current.signal,
        })
        if (!res.ok || !res.body) return
        setConnected(true)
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
              if (msg.type === 'init') {
                setOrders(msg.orders)
              } else if (msg.type === 'new') {
                setOrders(prev => {
                  if (prev.find(o => o._id === msg.order._id)) return prev
                  return [...prev, msg.order]
                })
              } else if (msg.type === 'update') {
                setOrders(prev => {
                  const active = ['pending', 'confirmed', 'preparing']
                  if (!active.includes(msg.order.status)) {
                    return prev.filter(o => o._id !== msg.order._id)
                  }
                  const idx = prev.findIndex(o => o._id === msg.order._id)
                  if (idx === -1) return [...prev, msg.order]
                  const next = [...prev]
                  next[idx] = msg.order
                  return next
                })
              } else if (msg.type === 'bill') {
                // Flash a bill alert on the card
                setBillAlerts(prev => ({ ...prev, [msg.orderId]: true }))
                // Play a sound alert if available
                try { new Audio('/bill-chime.mp3').play().catch(() => {}) } catch {}
              }
            } catch {}
          }
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          setConnected(false)
          setTimeout(connect, 4000)
        }
      }
    }
    connect()
    return () => { controllerRef.current?.abort() }
  }, [unlocked])

  // Bump order status (uses admin token if present, or no-auth — kitchen stream endpoint is open)
  const updateStatus = async (orderId, newStatus) => {
    const token = localStorage.getItem('token')
    if (!token) { alert('No admin token — log in as admin first'); return }
    try {
      await fetch(`${API_URL}/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      })
      // SSE will update the card automatically
    } catch { alert('Failed to update status') }
  }

  if (!unlocked) {
    return (
      <div className="kds-pin-screen">
        <div className="kds-pin-box">
          <div className="kds-pin-icon">👨‍🍳</div>
          <h2>Kitchen Display</h2>
          <p>Enter the kitchen PIN to unlock</p>
          <form onSubmit={unlock}>
            <input
              type="password"
              inputMode="numeric"
              maxLength={8}
              value={pin}
              onChange={e => setPin(e.target.value)}
              placeholder="Enter PIN"
              autoFocus
              className={pinError ? 'pin-error' : ''}
            />
            {pinError && <p className="kds-pin-err">Incorrect PIN</p>}
            <button type="submit">Unlock</button>
          </form>
          <p className="kds-pin-hint">Default PIN: 1234 — change it in Kitchen.jsx</p>
        </div>
      </div>
    )
  }

  return (
    <div className="kds-screen">
      <div className="kds-topbar">
        <span className="kds-title">👨‍🍳 Kitchen Display</span>
        <span className={`kds-conn ${connected ? 'live' : 'offline'}`}>
          {connected ? '● Live' : '○ Connecting…'}
        </span>
        <span className="kds-count">{orders.length} active order{orders.length !== 1 ? 's' : ''}</span>
        <button className="kds-lock" onClick={() => setUnlocked(false)}>🔒 Lock</button>
      </div>

      {orders.length === 0 && (
        <div className="kds-empty">
          <span>🧑‍🍳</span>
          <p>No active orders right now</p>
          <small>New orders will appear here instantly</small>
        </div>
      )}

      <div className="kds-grid">
        {[...orders]
          .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
          .map(order => (
            <OrderCard
              key={order._id}
              order={order}
              billAlert={!!billAlerts[order._id]}
              onMarkPreparing={(id) => updateStatus(id, 'preparing')}
              onMarkDone={(id) => updateStatus(id, 'out for delivery')}
            />
          ))}
      </div>
    </div>
  )
}

export default Kitchen
