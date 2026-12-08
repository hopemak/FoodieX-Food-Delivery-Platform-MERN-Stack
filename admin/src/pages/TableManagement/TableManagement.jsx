import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { API_URL, formatBirr } from '../../config'
import { useAuth } from '../../context/AuthContext'
import './TableManagement.css'

const TableManagement = () => {
  const { token } = useAuth()
  const [tables, setTables] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ number: '', label: '', capacity: 4 })
  const [msg, setMsg] = useState('')
  const auth = { headers: { Authorization: `Bearer ${token}` } }

  const load = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/tables/all`, auth)
      setTables(res.data)
    } catch { setMsg('Could not load tables') }
    finally { setLoading(false) }
  }

  useEffect(() => { if (token) load() }, [token])

  const add = async (e) => {
    e.preventDefault()
    if (!form.number.trim()) return
    try {
      await axios.post(`${API_URL}/api/tables`, form, auth)
      setForm({ number: '', label: '', capacity: 4 })
      setMsg('')
      load()
    } catch (err) { setMsg(err.response?.data?.message || 'Failed to add') }
  }

  const toggleOccupied = async (id) => {
    try { await axios.patch(`${API_URL}/api/tables/${id}/toggle`, {}, auth); load() }
    catch { alert('Failed') }
  }

  const toggleActive = async (id, active) => {
    try { await axios.put(`${API_URL}/api/tables/${id}`, { active: !active }, auth); load() }
    catch { alert('Failed') }
  }

  const remove = async (id) => {
    if (!window.confirm('Delete this table?')) return
    try { await axios.delete(`${API_URL}/api/tables/${id}`, auth); load() }
    catch (err) { alert(err.response?.data?.message || 'Failed') }
  }

  const activeTables = tables.filter(t => t.active)
  const occupied = activeTables.filter(t => t.occupied).length
  const free     = activeTables.filter(t => !t.occupied).length

  return (
    <div className="tm-page add">
      <h3>Table Status</h3>

      <div className="stat-cards" style={{ maxWidth: 420, marginBottom: 22 }}>
        <div className="stat-card good"><span>Free</span><b>{free}</b></div>
        <div className="stat-card warn"><span>Occupied</span><b>{occupied}</b></div>
        <div className="stat-card"><span>Total</span><b>{activeTables.length}</b></div>
      </div>

      <form className="tm-add-form" onSubmit={add}>
        <input
          placeholder="Table number e.g. 1 or T1"
          value={form.number}
          onChange={e => setForm({ ...form, number: e.target.value })}
          required
        />
        <input
          placeholder="Label (optional) e.g. Window seat"
          value={form.label}
          onChange={e => setForm({ ...form, label: e.target.value })}
        />
        <input
          type="number" placeholder="Seats" min="1" max="20"
          value={form.capacity}
          onChange={e => setForm({ ...form, capacity: Number(e.target.value) })}
        />
        <button type="submit">+ Add Table</button>
      </form>
      {msg && <p className="tm-msg">{msg}</p>}

      {loading && <p>Loading…</p>}

      <div className="tm-grid">
        {tables.map(t => (
          <div key={t._id} className={`tm-card ${t.occupied ? 'occupied' : 'free'} ${!t.active ? 'inactive' : ''}`}>
            <div className="tm-card-top">
              <span className="tm-num">Table {t.number}</span>
              <span className={`tm-status ${t.occupied ? 'occ' : 'fr'}`}>
                {t.occupied ? '🔴 Occupied' : '🟢 Free'}
              </span>
            </div>
            {t.label && <p className="tm-label">{t.label}</p>}
            <p className="tm-cap">👥 {t.capacity} seats</p>
            {t.currentOrderId && t.currentOrderId._id && (
              <p className="tm-order">
                Order #{String(t.currentOrderId._id).slice(-6).toUpperCase()}
                {t.currentOrderId.totalAmount ? ` · ${formatBirr(t.currentOrderId.totalAmount)}` : ''}
              </p>
            )}
            <div className="tm-actions">
              <button
                onClick={() => toggleOccupied(t._id)}
                className={t.occupied ? 'btn-free' : 'btn-occ'}
              >
                {t.occupied ? 'Mark Free' : 'Mark Occupied'}
              </button>
              <button onClick={() => toggleActive(t._id, t.active)} className="btn-hide">
                {t.active ? 'Hide' : 'Show'}
              </button>
              <button onClick={() => remove(t._id)} className="btn-del">🗑</button>
            </div>
          </div>
        ))}
      </div>

      {!loading && tables.length === 0 && (
        <p style={{ color: '#9a826a', marginTop: 20 }}>
          No tables yet. Add your first table above.
        </p>
      )}
    </div>
  )
}

export default TableManagement
