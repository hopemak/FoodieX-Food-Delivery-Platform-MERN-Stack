import React, { useState, useEffect } from 'react'
import './Order.css'
import axios from 'axios'
import { useAuth } from '../../context/AuthContext'
import { API_URL, formatBirr } from '../../config'

const Order = ({ url = API_URL }) => {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const { token } = useAuth()
  const [statusFilter, setStatusFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [exporting, setExporting] = useState(false)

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

  const setETA = async (order) => {
    const input = window.prompt('Set estimated delivery time (minutes from now):', order.etaMinutes || 30)
    if (input === null) return
    const minutes = Number(input)
    if (!Number.isInteger(minutes) || minutes < 1 || minutes > 240) {
      alert('Enter a whole number between 1 and 240')
      return
    }
    try {
      await axios.patch(`${url}/api/orders/${order._id}/eta`, { etaMinutes: minutes }, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const res = await axios.get(`${url}/api/orders/admin`, { headers: { Authorization: `Bearer ${token}` } })
      setOrders(res.data)
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to set ETA')
    }
  }

  if (!token) return <div>Please log in as admin</div>
  if (loading) return <div>Loading...</div>
  if (orders.length === 0) return <div>No orders</div>

  const q = query.trim().toLowerCase()
  const visibleOrders = orders.filter(o => {
    if (statusFilter !== 'all' && o.status !== statusFilter) return false
    if (!q) return true
    const hay = [o._id, o.user?.name, o.user?.email, o.address?.street, o.address?.city].join(' ').toLowerCase()
    return hay.includes(q)
  })

  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))

  const handleExport = async () => {
    setExporting(true)
    try {
      const params = new URLSearchParams()
      if (statusFilter !== 'all') params.set('status', statusFilter)
      if (fromDate) params.set('from', fromDate)
      if (toDate) params.set('to', toDate)

      const res = await fetch(`${url}/api/orders/export/csv?${params}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (!res.ok) throw new Error('Export failed')
      const blob = await res.blob()
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = `orders_${new Date().toISOString().slice(0, 10)}.csv`
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(link.href)
    } catch (err) {
      alert('Export failed: ' + err.message)
    } finally {
      setExporting(false)
    }
  }

  const printOrder = (order) => {
    const w = window.open('', '_blank', 'width=420,height=640')
    if (!w) { alert('Please allow pop-ups to print'); return }
    const rows = order.items.map(it =>
      `<tr><td>${esc(it.name)} x${it.quantity}</td><td style="text-align:right">${formatBirr(it.price * it.quantity)}</td></tr>`
    ).join('')
    const addr = [order.address?.street, order.address?.city, order.address?.postalCode, order.address?.country].filter(Boolean).join(', ')
    w.document.write(`<html><head><title>Order ${esc(order._id.slice(-6))}</title>
      <style>body{font-family:Arial,sans-serif;padding:20px;color:#222}h2{text-align:center;margin:0}p{margin:4px 0}table{width:100%;border-collapse:collapse;margin:10px 0}td{padding:4px 0;border-bottom:1px dashed #bbb}.t{font-size:18px;font-weight:bold;text-align:right}</style></head><body>
      <h2>Woliso Lewi Cafe</h2><p style="text-align:center">Order receipt</p><hr>
      <p><b>Order #${esc(order._id.slice(-6))}</b></p>
      <p>Date: ${esc(new Date(order.createdAt).toLocaleString())}</p>
      <p>Customer: ${esc(order.user?.name || 'Unknown')} ${esc(order.user?.email || '')}</p>
      <p>Address: ${esc(addr)}</p>
      <p>Phone: ${esc(order.phone || '-')}</p>
      <p>Type: ${order.orderType === 'dine-in' ? 'Dine In' + (order.tableNumber ? ' — Table ' + esc(order.tableNumber) : '') : order.orderType === 'takeaway' ? 'Takeaway' : 'Delivery'}</p>
      ${order.note ? '<p>Note: ' + esc(order.note) + '</p>' : ''}
      <table>${rows}</table>
      <p class="t">Total: ${formatBirr(order.totalAmount)}</p>
      <p>Payment: ${order.paymentId === 'cash-on-delivery' ? 'Cash on delivery' : esc(order.paymentId)} (${esc(order.paymentStatus)})</p>
      <p>Status: ${esc(order.status)}</p>
      </body></html>`)
    w.document.close()
    w.focus()
    w.print()
  }

  return (
    <div className="order add">
      <h3>Orders</h3>
      {(() => {
        const today = new Date().toDateString()
        const counted = orders.filter(o => o.status !== 'cancelled')
        const sales = counted.reduce((s, o) => s + (o.totalAmount || 0), 0)
        const todayCount = orders.filter(o => new Date(o.createdAt).toDateString() === today).length
        const pending = orders.filter(o => o.status === 'pending').length
        return (
          <div className="stat-cards">
            <div className="stat-card"><span>All orders</span><b>{orders.length}</b></div>
            <div className="stat-card warn"><span>Pending</span><b>{pending}</b></div>
            <div className="stat-card"><span>Today</span><b>{todayCount}</b></div>
            <div className="stat-card good"><span>Sales</span><b>{formatBirr(sales)}</b></div>
          </div>
        )
      })()}
      <div className="order-tools">
        <input
          type="text"
          className="order-search"
          placeholder="Search customer, email, order number or address..."
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
        <div className="filter-tabs">
          {['all', 'pending', 'confirmed', 'preparing', 'out for delivery', 'delivered', 'cancelled'].map(s => (
            <button key={s} type="button" className={statusFilter === s ? 'tab active' : 'tab'} onClick={() => setStatusFilter(s)}>
              {s === 'all' ? 'All' : s} ({s === 'all' ? orders.length : orders.filter(o => o.status === s).length})
            </button>
          ))}
        </div>
        <div className="export-row">
          <label>From: <input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)} className="date-input" /></label>
          <label>To: <input type="date" value={toDate} onChange={e => setToDate(e.target.value)} className="date-input" /></label>
          <button type="button" className="export-btn" onClick={handleExport} disabled={exporting}>
            {exporting ? '⏳ Exporting…' : '⬇️ Export CSV'}
          </button>
          <small className="export-hint">{visibleOrders.length} orders shown · {orders.length} total</small>
        </div>
      </div>
      {visibleOrders.length === 0 && <p>No orders match.</p>}
      {visibleOrders.map(order => (
        <div key={order._id} className={`order-item st-${String(order.status).replace(/ /g, '-')}`}>
          <p>Order #{order._id.slice(-6)}</p>
          <p>Customer: {order.user?.name || 'Unknown'} {order.user?.email ? '(' + order.user.email + ')' : ''}</p>
          <p>Date: {new Date(order.createdAt).toLocaleString()}</p>
          <p>Items:</p>
          <ul>
            {order.items.map((it, i) => (
              <li key={i}>{it.name} x{it.quantity} - {formatBirr(it.price * it.quantity)}</li>
            ))}
          </ul>
          <p>
            <b>
              {order.orderType === 'dine-in'
                ? `🍽 Dine In${order.tableNumber ? ` — Table ${order.tableNumber}` : ''}`
                : order.orderType === 'takeaway'
                ? '🥡 Takeaway'
                : '🛵 Delivery'}
            </b>
          </p>
          <p>Address: {[order.address?.street, order.address?.city, order.address?.postalCode, order.address?.country].filter(Boolean).join(', ')}</p>
          <p>Phone: <b>{order.phone || '-'}</b></p>
          {order.deliveryZone && <p>Delivery area: {order.deliveryZone} ({formatBirr(order.deliveryFee)})</p>}
          {order.note && (
            <div className="order-note-box">
              <span className="note-icon">📝</span>
              <div>
                <b>Customer Note</b>
                <p>{order.note}</p>
              </div>
            </div>
          )}
          {order.promoCode && <p>Promo: {order.promoCode} (-{formatBirr(order.discount)})</p>}
          {order.pointsUsed > 0 && <p>Reward points used: {order.pointsUsed} (free delivery)</p>}
          <p>Payment: {order.paymentId === 'cash-on-delivery' ? 'Cash on delivery' : order.paymentId} ({order.paymentStatus})</p>
          <p><b>Total: {formatBirr(order.totalAmount)}</b></p>
          <p>Status: <span className={`status-pill sp-${String(order.status).replace(/ /g, '-')}`}>{order.status}</span></p>
          <div className="order-controls">
            <select value={order.status} onChange={e => updateStatus(order._id, e.target.value)}>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="preparing">Preparing</option>
              <option value="out for delivery">Out for delivery</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
            {!['delivered', 'cancelled'].includes(order.status) && (
              <button
                type="button"
                className="eta-btn"
                onClick={() => setETA(order)}
                title="Set estimated delivery time"
              >
                ⏱ {order.etaMinutes ? `ETA ${order.etaMinutes}m` : 'Set ETA'}
              </button>
            )}
            <button type="button" className="print-btn" onClick={() => printOrder(order)}>Print</button>
          </div>
        </div>
      ))}
    </div>
  )
}

export default Order