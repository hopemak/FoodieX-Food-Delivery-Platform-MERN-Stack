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

  useEffect(() => {
    if (token) {
      axios.get(`${API_URL}/api/addresses`, { headers: { Authorization: `Bearer ${token}` } })
        .then(res => setAddresses(res.data || []))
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
    </div>
  )
}

export default Profile
