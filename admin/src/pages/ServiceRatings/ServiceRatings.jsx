import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { API_URL } from '../../config'
import { useAuth } from '../../context/AuthContext'
import './ServiceRatings.css'

const Stars = ({ n }) => <span>{'★'.repeat(n)}{'☆'.repeat(5 - n)}</span>

const ServiceRatings = () => {
  const { token } = useAuth()
  const [list, setList] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const auth = { headers: { Authorization: `Bearer ${token}` } }

  const load = async () => {
    try {
      const [ratings, s] = await Promise.all([
        axios.get(`${API_URL}/api/service-ratings/admin/all`, auth),
        axios.get(`${API_URL}/api/service-ratings/stats`),
      ])
      setList(ratings.data)
      setStats(s.data)
    } catch { } finally { setLoading(false) }
  }
  useEffect(() => { if (token) load() }, [token])

  const remove = async (id) => {
    if (!window.confirm('Delete this rating?')) return
    try {
      await axios.delete(`${API_URL}/api/service-ratings/${id}`, auth)
      load()
    } catch { alert('Failed') }
  }

  if (loading) return <div className="sr-page add"><h3>Service Ratings</h3><p>Loading…</p></div>

  return (
    <div className="sr-page add">
      <h3>Service Ratings</h3>

      {stats && (
        <div className="stat-cards">
          <div className="stat-card"><span>Overall</span><b>⭐ {stats.avgOverall}/5</b><small>{stats.count} ratings</small></div>
          <div className="stat-card warn"><span>Delivery Speed</span><b>🛵 {stats.avgSpeed}/5</b></div>
          <div className="stat-card"><span>Packaging</span><b>📦 {stats.avgPackaging}/5</b></div>
        </div>
      )}

      {list.length === 0 && <p>No service ratings yet.</p>}
      {list.map(r => (
        <div key={r._id} className="sr-card">
          <div className="sr-head">
            <b>{r.userName || 'Customer'}</b>
            <small>{new Date(r.createdAt).toLocaleDateString()}</small>
          </div>
          <div className="sr-scores">
            <span>🛵 <Stars n={r.deliverySpeed} /></span>
            <span>📦 <Stars n={r.packaging} /></span>
            <span>⭐ <Stars n={r.overall} /></span>
          </div>
          {r.comment && <p className="sr-comment">"{r.comment}"</p>}
          <button className="sr-delete" onClick={() => remove(r._id)}>Delete</button>
        </div>
      ))}
    </div>
  )
}

export default ServiceRatings
