import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { API_URL } from '../../config'
import { useAuth } from '../../context/AuthContext'

const Messages = () => {
  const { token } = useAuth()
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const auth = { headers: { Authorization: `Bearer ${token}` } }

  const load = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/contact/admin/all`, auth)
      setList(res.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => { if (token) load() }, [token])

  const toggle = async (id) => { try { await axios.patch(`${API_URL}/api/contact/${id}/read`, {}, auth); load() } catch { alert('Failed') } }
  const remove = async (id) => {
    if (!window.confirm('Delete this message?')) return
    try { await axios.delete(`${API_URL}/api/contact/${id}`, auth); load() } catch { alert('Failed') }
  }

  if (loading) return <div>Loading...</div>
  return (
    <div className="order add">
      <h3>Messages ({list.filter(m => !m.read).length} unread)</h3>
      {list.length === 0 && <p>No messages yet.</p>}
      {list.map(m => (
        <div key={m._id} className="order-item" style={{ opacity: m.read ? 0.65 : 1 }}>
          <p>{m.name} {m.read ? '' : '🔵'}</p>
          <p>{m.phone && <>📞 <a href={`tel:${m.phone}`}>{m.phone}</a> </>}{m.email && <>✉️ <a href={`mailto:${m.email}`}>{m.email}</a></>}</p>
          <p>{m.message}</p>
          <p style={{ fontSize: 12 }}>{new Date(m.createdAt).toLocaleString()}</p>
          <button type="button" className="print-btn" onClick={() => toggle(m._id)}>{m.read ? 'Mark unread' : 'Mark read'}</button>
          <button type="button" className="print-btn" onClick={() => remove(m._id)}>Delete</button>
        </div>
      ))}
    </div>
  )
}

export default Messages
