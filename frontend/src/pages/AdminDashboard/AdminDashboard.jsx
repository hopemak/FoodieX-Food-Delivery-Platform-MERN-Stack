import React, { useEffect, useState } from 'react'
import './AdminDashboard.css'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { formatBirr, API_URL } from '../../config'

const StatCard = ({ icon, label, value, sub }) => (
  <div className="stat-card">
    <div className="stat-icon">{icon}</div>
    <div className="stat-info">
      <p className="stat-value">{value}</p>
      <p className="stat-label">{label}</p>
      {sub && <p className="stat-sub">{sub}</p>}
    </div>
  </div>
)

const AdminDashboard = () => {
  const { user, token } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user?.isAdmin) { navigate('/'); return }
    axios.get(`${API_URL}/api/dashboard/stats`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(r => setStats(r.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [token])

  if (loading) return (
    <div className="admin-dash">
      <div className="dash-loading">
        <div className="dash-spinner" />
        <p>Loading dashboard…</p>
      </div>
    </div>
  )

  if (!stats) return (
    <div className="admin-dash">
      <p className="dash-error">Could not load dashboard stats. Make sure the backend is running.</p>
    </div>
  )

  const statusColor = { pending: '#8a5c00', confirmed: '#1e40af', preparing: '#92400e', 'out for delivery': '#166534', delivered: '#166534', cancelled: '#991b1b' }

  return (
    <div className="admin-dash">
      <div className="dash-header">
        <h2>Dashboard</h2>
        <p>Welcome back, <strong>{user.name}</strong></p>
      </div>

      {/* Stats grid */}
      <div className="stats-grid">
        <StatCard icon="📦" label="Total Orders" value={stats.totalOrders} />
        <StatCard icon="🕐" label="Today's Orders" value={stats.todayOrders} />
        <StatCard icon="⏳" label="Pending" value={stats.pendingOrders} />
        <StatCard icon="✅" label="Delivered" value={stats.deliveredOrders} />
        <StatCard icon="👥" label="Customers" value={stats.totalUsers} />
        <StatCard icon="🍽️" label="Menu Items" value={stats.totalFoods} />
        <StatCard icon="💰" label="Total Revenue" value={formatBirr(stats.totalRevenue)} />
        <StatCard icon="📅" label="This Month" value={formatBirr(stats.monthRevenue)} sub={`Today: ${formatBirr(stats.todayRevenue)}`} />
      </div>

      <div className="dash-bottom">
        {/* Recent orders */}
        <div className="dash-section">
          <h3>Recent Orders</h3>
          <div className="recent-orders">
            {stats.recentOrders.map(o => (
              <div key={o._id} className="recent-order-row">
                <div>
                  <p className="ro-id">#{o._id.slice(-6).toUpperCase()}</p>
                  <p className="ro-customer">{o.user?.name || 'Unknown'}</p>
                </div>
                <div className="ro-right">
                  <span className="ro-amount">{formatBirr(o.totalAmount)}</span>
                  <span className="ro-status" style={{ color: statusColor[o.status] || '#333' }}>
                    {o.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top selling items */}
        <div className="dash-section">
          <h3>Top Selling Items</h3>
          <div className="top-foods">
            {stats.topFoods.map((f, i) => (
              <div key={f._id} className="top-food-row">
                <span className="tf-rank">#{i + 1}</span>
                <span className="tf-name">{f._id}</span>
                <span className="tf-count">{f.count} sold</span>
                <span className="tf-revenue">{formatBirr(f.revenue)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard
