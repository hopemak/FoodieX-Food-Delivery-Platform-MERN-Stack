import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { API_URL, formatBirr } from '../../config'
import { useAuth } from '../../context/AuthContext'

const dayKey = (d) => {
  const x = new Date(d)
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`
}

const Dashboard = () => {
  const { token } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [exporting, setExporting] = useState(false)

  useEffect(() => {
    if (!token) return
    const load = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/orders/admin`, { headers: { Authorization: `Bearer ${token}` } })
        setOrders(res.data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    load()
    const timer = setInterval(load, 30000)
    return () => clearInterval(timer)
  }, [token])

  if (loading) return <div>Loading...</div>

  const handleExport = async (period) => {
    setExporting(true)
    try {
      const params = new URLSearchParams()
      if (period === 'today') {
        params.set('from', new Date().toISOString().slice(0, 10))
        params.set('to', new Date().toISOString().slice(0, 10))
      } else if (period === 'month') {
        const now = new Date()
        params.set('from', `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`)
        params.set('to', now.toISOString().slice(0, 10))
      }
      const res = await fetch(`${API_URL}/api/orders/export/csv?${params}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const blob = await res.blob()
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = `orders_${period}_${new Date().toISOString().slice(0, 10)}.csv`
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(link.href)
    } catch { alert('Export failed') }
    finally { setExporting(false) }
  }

  const counted = orders.filter(o => o.status !== 'cancelled')
  const now = new Date()
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  const DAY = 24 * 60 * 60 * 1000
  const sumSince = (ms) => counted.filter(o => new Date(o.createdAt).getTime() >= ms).reduce((s, o) => s + (o.totalAmount || 0), 0)
  const countSince = (ms) => counted.filter(o => new Date(o.createdAt).getTime() >= ms).length

  const allSales = counted.reduce((s, o) => s + (o.totalAmount || 0), 0)
  const avg = counted.length ? Math.round(allSales / counted.length) : 0

  // last 7 days, oldest first
  const days = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date(startOfDay - i * DAY)
    const key = dayKey(d)
    const total = counted.filter(o => dayKey(o.createdAt) === key).reduce((s, o) => s + (o.totalAmount || 0), 0)
    days.push({ key, label: d.toLocaleDateString(undefined, { weekday: 'short' }), total })
  }
  const maxDay = Math.max(1, ...days.map(d => d.total))

  // top foods by quantity
  const foodMap = {}
  counted.forEach(o => (o.items || []).forEach(it => {
    const f = foodMap[it.name] || (foodMap[it.name] = { name: it.name, qty: 0, money: 0 })
    f.qty += it.quantity
    f.money += it.price * it.quantity
  }))
  const topFoods = Object.values(foodMap).sort((a, b) => b.qty - a.qty).slice(0, 5)

  const statuses = ['pending', 'confirmed', 'preparing', 'out for delivery', 'delivered', 'cancelled']
  const promoUsed = counted.filter(o => o.promoCode).length
  const pointsUsed = counted.reduce((s, o) => s + (o.pointsUsed || 0), 0)

  return (
    <div className="order add dashboard">
      <h3>Dashboard</h3>

      <div className="stat-cards">
        <div className="stat-card good"><span>Sales today</span><b>{formatBirr(sumSince(startOfDay))}</b><small>{countSince(startOfDay)} orders</small></div>
        <div className="stat-card good"><span>Last 7 days</span><b>{formatBirr(sumSince(startOfDay - 6 * DAY))}</b><small>{countSince(startOfDay - 6 * DAY)} orders</small></div>
        <div className="stat-card good"><span>Last 30 days</span><b>{formatBirr(sumSince(startOfDay - 29 * DAY))}</b><small>{countSince(startOfDay - 29 * DAY)} orders</small></div>
        <div className="stat-card"><span>All time</span><b>{formatBirr(allSales)}</b><small>{counted.length} orders</small></div>
        <div className="stat-card warn"><span>Average order</span><b>{formatBirr(avg)}</b></div>
        <div className="stat-card warn"><span>Pending now</span><b>{orders.filter(o => o.status === 'pending').length}</b></div>
      </div>

      <div className="dash-panel">
        <h4>Sales, last 7 days</h4>
        <div className="bar-chart">
          {days.map(d => (
            <div key={d.key} className="bar-col" title={formatBirr(d.total)}>
              <span className="bar-value">{d.total ? Math.round(d.total) : ''}</span>
              <div className="bar" style={{ height: `${Math.max(3, (d.total / maxDay) * 100)}%` }}></div>
              <span className="bar-label">{d.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="dash-two">
        <div className="dash-panel">
          <h4>Top foods</h4>
          {topFoods.length === 0 && <p>No sales yet.</p>}
          {topFoods.map((f, i) => (
            <div key={f.name} className="top-row"><span>{i + 1}. {f.name}</span><b>{f.qty} sold · {formatBirr(f.money)}</b></div>
          ))}
        </div>
        <div className="dash-panel">
          <h4>Orders by status</h4>
          {statuses.map(s => (
            <div key={s} className="top-row"><span style={{ textTransform: 'capitalize' }}>{s}</span><b>{orders.filter(o => o.status === s).length}</b></div>
          ))}
          <div className="top-row"><span>Promo codes used</span><b>{promoUsed}</b></div>
          <div className="top-row"><span>Reward points redeemed</span><b>{pointsUsed}</b></div>
        </div>
      </div>
      <div className="dash-panel">
        <h4>Quick Export</h4>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button className="export-btn" onClick={() => handleExport('today')} disabled={exporting}>
            ⬇️ Today's Orders
          </button>
          <button className="export-btn" onClick={() => handleExport('month')} disabled={exporting}>
            ⬇️ This Month
          </button>
          <button className="export-btn" onClick={() => handleExport('all')} disabled={exporting}>
            ⬇️ All Orders
          </button>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
