import React, { useState } from 'react'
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
    </div>
  )
}

export default Profile
