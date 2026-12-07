import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { API_URL, formatBirr } from '../../config'
import { useAuth } from '../../context/AuthContext'
import './Promos.css'

const empty = { code: '', percent: '', fixed: '', minOrder: '', maxUses: '', oncePerUser: false, expires: '' }

const Promos = () => {
  const { token } = useAuth()
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState(empty)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const auth = { headers: { Authorization: `Bearer ${token}` } }

  const load = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/promos`, auth)
      setList(res.data)
    } catch { } finally { setLoading(false) }
  }

  useEffect(() => { if (token) load() }, [token])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      await axios.post(`${API_URL}/api/promos`, form, auth)
      setForm(empty)
      load()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create promo')
    } finally { setSaving(false) }
  }

  const toggle = async (id) => {
    try { await axios.patch(`${API_URL}/api/promos/${id}/toggle`, {}, auth); load() }
    catch { alert('Failed') }
  }

  const remove = async (id) => {
    if (!window.confirm('Delete this promo code?')) return
    try { await axios.delete(`${API_URL}/api/promos/${id}`, auth); load() }
    catch { alert('Failed') }
  }

  return (
    <div className="promos-page add">
      <h3>Promo Codes</h3>

      {/* Create form */}
      <div className="promo-form-card">
        <h4>Create New Promo</h4>
        <form onSubmit={handleSubmit} className="promo-form">
          <div className="promo-form-row">
            <label>Code *
              <input name="code" value={form.code} onChange={handleChange} placeholder="e.g. SAVE20" required />
            </label>
            <label>% Discount
              <input name="percent" type="number" min="0" max="100" value={form.percent} onChange={handleChange} placeholder="0" />
            </label>
            <label>Fixed (Birr)
              <input name="fixed" type="number" min="0" value={form.fixed} onChange={handleChange} placeholder="0" />
            </label>
          </div>
          <div className="promo-form-row">
            <label>Min Order (Birr)
              <input name="minOrder" type="number" min="0" value={form.minOrder} onChange={handleChange} placeholder="0" />
            </label>
            <label>Max Uses (0 = unlimited)
              <input name="maxUses" type="number" min="0" value={form.maxUses} onChange={handleChange} placeholder="0" />
            </label>
            <label>Expires
              <input name="expires" type="date" value={form.expires} onChange={handleChange} />
            </label>
          </div>
          <label className="promo-check">
            <input name="oncePerUser" type="checkbox" checked={form.oncePerUser} onChange={handleChange} />
            One use per customer
          </label>
          {error && <p className="promo-err">{error}</p>}
          <button type="submit" disabled={saving}>{saving ? 'Creating…' : '+ Create Promo'}</button>
        </form>
      </div>

      {/* List */}
      {loading && <p>Loading…</p>}
      {!loading && list.length === 0 && <p>No promo codes yet.</p>}
      <div className="promo-list">
        {list.map(p => (
          <div key={p._id} className={`promo-card ${p.active ? '' : 'inactive'}`}>
            <div className="promo-card-top">
              <span className="promo-code">{p.code}</span>
              <span className={`promo-status ${p.active ? 'on' : 'off'}`}>{p.active ? 'Active' : 'Paused'}</span>
            </div>
            <div className="promo-details">
              <span>{p.percent ? `${p.percent}% off` : `${formatBirr(p.fixed)} off`}</span>
              {p.minOrder > 0 && <span>Min: {formatBirr(p.minOrder)}</span>}
              {p.maxUses > 0 && <span>Limit: {p.uses}/{p.maxUses} used</span>}
              {p.maxUses === 0 && <span>Used: {p.uses}×</span>}
              {p.oncePerUser && <span>Once/user</span>}
              {p.expires && <span>Expires: {p.expires}</span>}
            </div>
            <div className="promo-actions">
              <button className="promo-toggle-btn" onClick={() => toggle(p._id)}>
                {p.active ? 'Pause' : 'Activate'}
              </button>
              <button className="promo-delete-btn" onClick={() => remove(p._id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Promos
