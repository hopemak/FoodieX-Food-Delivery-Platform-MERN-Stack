import React, { useState, useEffect } from 'react'
import './Profile.css'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { API_URL } from '../../config'

const Profile = () => {
  const { user, token, logout } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState(user?.name || '')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [msg, setMsg] = useState({ text: '', type: '' })
  const [loading, setLoading] = useState(false)
  const [addresses, setAddresses] = useState([])
  const [referral, setReferral] = useState(null)
  const [stats, setStats] = useState(null)

  useEffect(() => {
    if (token) {
      axios.get(`${API_URL}/api/addresses`, { headers: { Authorization: `Bearer ${token}` } })
        .then(res => setAddresses(res.data || []))
        .catch(() => {})
      axios.get(`${API_URL}/api/user/referral`, { headers: { Authorization: `Bearer ${token}` } })
        .then(res => setReferral(res.data))
        .catch(() => {})
      axios.get(`${API_URL}/api/orders/my-stats`, { headers: { Authorization: `Bearer ${token}` } })
        .then(res => setStats(res.data))
        .catch(() => {})
    }
  }, [token])

  const removeAddress = async (id) => {
    if (!window.confirm('Delete this saved address?')) return
    try {
      await axios.delete(`${API_URL}/api/addresses/${id}`, { headers: { Authorization: `Bearer ${token}` } })
      setAddresses(prev => prev.filter(a => a._id !== id))
    } catch { alert('Could not delete address') }
  }

  const makeDefault = async (id) => {
    try {
      await axios.put(`${API_URL}/api/addresses/${id}`, { isDefault: true }, { headers: { Authorization: `Bearer ${token}` } })
      const res = await axios.get(`${API_URL}/api/addresses`, { headers: { Authorization: `Bearer ${token}` } })
      setAddresses(res.data || [])
    } catch { alert('Could not update') }
  }


  if (!user) {
    navigate('/')
    return null
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setMsg({ text: '', type: '' })

    if (newPassword && newPassword !== confirmPassword) {
      setMsg({ text: 'New passwords do not match.', type: 'error' })
      return
    }
    if (newPassword && newPassword.length < 6) {
      setMsg({ text: 'New password must be at least 6 characters.', type: 'error' })
      return
    }

    setLoading(true)
    try {
      const payload = { name }
      if (newPassword) {
        payload.currentPassword = currentPassword
        payload.newPassword = newPassword
      }
      await axios.put(`${API_URL}/api/user/profile`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setMsg({ text: 'Profile updated successfully!', type: 'success' })
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Update failed.', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="profile-page">
      <div className="profile-card">
        <div className="profile-avatar">
          <span>{user.name?.charAt(0).toUpperCase()}</span>
        </div>
        <h2>{user.name}</h2>
        <p className="profile-email">{user.email}</p>
        {user.isAdmin && <span className="profile-badge">Admin</span>}
      </div>

      <form className="profile-form" onSubmit={handleSave}>
        <h3>Edit Profile</h3>

        <div className="profile-field">
          <label>Full Name</label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Your full name"
            required
          />
        </div>

        <div className="profile-field">
          <label>Email</label>
          <input type="email" value={user.email} disabled className="disabled-input" />
          <small>Email cannot be changed.</small>
        </div>

        <div className="profile-divider">
          <span>Change Password</span>
        </div>
        <small className="profile-hint">Leave blank to keep your current password.</small>

        <div className="profile-field">
          <label>Current Password</label>
          <input
            type="password"
            value={currentPassword}
            onChange={e => setCurrentPassword(e.target.value)}
            placeholder="Enter current password"
          />
        </div>

        <div className="profile-field">
          <label>New Password</label>
          <input
            type="password"
            value={newPassword}
            onChange={e => setNewPassword(e.target.value)}
            placeholder="Minimum 6 characters"
          />
        </div>

        <div className="profile-field">
          <label>Confirm New Password</label>
          <input
            type="password"
            value={confirmPassword}
            onChange={e => setConfirmPassword(e.target.value)}
            placeholder="Repeat new password"
          />
        </div>

        {msg.text && (
          <p className={`profile-msg ${msg.type}`}>{msg.text}</p>
        )}

        <button type="submit" disabled={loading} className="profile-save-btn">
          {loading ? 'Saving…' : 'Save Changes'}
        </button>
      </form>
      <div className="profile-addresses">
        <h3>📍 Saved Delivery Addresses</h3>
        {addresses.length === 0 && (
          <p className="addr-empty">No saved addresses yet. Save one at checkout.</p>
        )}
        {addresses.map(a => (
          <div key={a._id} className={`addr-card ${a.isDefault ? 'default' : ''}`}>
            <div className="addr-info">
              <b>{a.label}</b> {a.isDefault && <span className="default-badge">Default</span>}
              <small>{a.street}, {a.city} {a.postalCode && `· ${a.postalCode}`}</small>
              {a.phone && <small>📞 {a.phone}</small>}
            </div>
            <div className="addr-actions">
              {!a.isDefault && (
                <button onClick={() => makeDefault(a._id)} className="addr-btn">★ Make Default</button>
              )}
              <button onClick={() => removeAddress(a._id)} className="addr-btn danger">🗑 Delete</button>
            </div>
          </div>
        ))}
      </div>

      {/* Order Analytics */}
      {stats && (
        <div className="profile-section analytics-section">
          <h3>📊 Your Order History</h3>
          <div className="analytics-grid">
            <div className="analytics-card">
              <span className="analytics-value">{stats.totalOrders}</span>
              <span className="analytics-label">Total Orders</span>
            </div>
            <div className="analytics-card">
              <span className="analytics-value">{stats.totalSpent?.toLocaleString()} Birr</span>
              <span className="analytics-label">Total Spent</span>
            </div>
            <div className="analytics-card">
              <span className="analytics-value">{stats.avgOrderValue?.toLocaleString()} Birr</span>
              <span className="analytics-label">Avg Order</span>
            </div>
            {stats.favouriteDish && (
              <div className="analytics-card highlight">
                <span className="analytics-value">🍽 {stats.favouriteDish}</span>
                <span className="analytics-label">Favourite Dish ({stats.favouriteDishCount}×)</span>
              </div>
            )}
            {stats.topCategory && (
              <div className="analytics-card">
                <span className="analytics-value">{stats.topCategory}</span>
                <span className="analytics-label">Top Category</span>
              </div>
            )}
            {stats.memberSince && (
              <div className="analytics-card">
                <span className="analytics-value">{new Date(stats.memberSince).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>
                <span className="analytics-label">Member Since</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Referral Program */}
      {referral && (
        <div className="profile-section referral-section">
          <h3>🎁 Refer a Friend</h3>
          <p className="referral-desc">
            Share your code — your friend gets <strong>25 Birr off</strong> their first order,
            and you get <strong>25 Birr off</strong> your next one too.
          </p>
          <div className="referral-code-box">
            <span className="referral-code">{referral.code}</span>
            <button
              className="referral-copy-btn"
              onClick={() => {
                navigator.clipboard.writeText(referral.code)
                  .then(() => alert('Code copied to clipboard!'))
              }}
            >
              Copy
            </button>
          </div>
          {referral.count > 0 && (
            <p className="referral-count">
              🎉 You've referred <strong>{referral.count}</strong> friend{referral.count > 1 ? 's' : ''}!
            </p>
          )}
          {referral.referredBy && (
            <p className="referral-used">✅ You joined via a referral code.</p>
          )}
        </div>
      )}
    </div>
  )
}

export default Profile
