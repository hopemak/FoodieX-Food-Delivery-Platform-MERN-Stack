import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { API_URL } from '../../config'
import { useAuth } from '../../context/AuthContext'
import './Users.css'

const Users = () => {
  const { token, user: me } = useAuth()
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const auth = { headers: { Authorization: `Bearer ${token}` } }

  const load = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/user/admin/all`, auth)
      setList(res.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { if (token) load() }, [token])

  const toggleAdmin = async (id) => {
    if (!window.confirm('Change this user\'s admin status?')) return
    try {
      await axios.patch(`${API_URL}/api/user/${id}/toggle-admin`, {}, auth)
      load()
    } catch (err) {
      alert(err.response?.data?.message || 'Failed')
    }
  }

  const filtered = list.filter(u => {
    if (!query) return true
    const q = query.toLowerCase()
    return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
  })

  return (
    <div className="users-page add">
      <h3>Customers &amp; Admins</h3>

      <div className="users-stats">
        <div className="stat-card"><span>Total Users</span><b>{list.length}</b></div>
        <div className="stat-card warn"><span>Admins</span><b>{list.filter(u => u.isAdmin).length}</b></div>
        <div className="stat-card good"><span>Customers</span><b>{list.filter(u => !u.isAdmin).length}</b></div>
      </div>

      <input
        className="order-search"
        type="text"
        placeholder="Search by name or email…"
        value={query}
        onChange={e => setQuery(e.target.value)}
        style={{ maxWidth: 420, marginBottom: 18 }}
      />

      {loading && <p>Loading…</p>}
      {!loading && filtered.length === 0 && <p>No users found.</p>}

      <div className="users-table">
        <div className="users-row users-header">
          <span>Name</span>
          <span>Email</span>
          <span>Role</span>
          <span>Joined</span>
          <span>Action</span>
        </div>
        {filtered.map(u => (
          <div key={u._id} className={`users-row ${u.isAdmin ? 'is-admin' : ''}`}>
            <span className="u-name">{u.name}</span>
            <span className="u-email">{u.email}</span>
            <span>
              <span className={`role-badge ${u.isAdmin ? 'admin' : 'customer'}`}>
                {u.isAdmin ? '🛡 Admin' : '👤 Customer'}
              </span>
            </span>
            <span className="u-date">{new Date(u.createdAt).toLocaleDateString()}</span>
            <span>
              {String(u._id) !== String(me?._id) && (
                <button
                  className={`role-toggle-btn ${u.isAdmin ? 'demote' : 'promote'}`}
                  onClick={() => toggleAdmin(u._id)}
                >
                  {u.isAdmin ? 'Remove Admin' : 'Make Admin'}
                </button>
              )}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Users
