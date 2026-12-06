import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { API_URL } from '../../config'
import { useAuth } from '../../context/AuthContext'

const Reviews = () => {
  const { token } = useAuth()
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)

  const load = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/reviews/admin/all`, { headers: { Authorization: `Bearer ${token}` } })
      setList(res.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => { if (token) load() }, [token])

  const remove = async (id) => {
    if (!window.confirm('Delete this review?')) return
    try {
      await axios.delete(`${API_URL}/api/reviews/${id}`, { headers: { Authorization: `Bearer ${token}` } })
      load()
    } catch { alert('Could not delete the review') }
  }

  if (loading) return <div>Loading...</div>
  return (
    <div className="order add">
      <h3>Reviews</h3>
      {list.length === 0 && <p>No reviews yet.</p>}
      {list.map(r => (
        <div key={r._id} className="order-item">
          <p>{r.foodName || r.food} - {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</p>
          <p>By: {r.userName || '-'} ({new Date(r.createdAt).toLocaleDateString()})</p>
          {r.comment && <p><i>{r.comment}</i></p>}
          <button type="button" className="print-btn" onClick={() => remove(r._id)}>Delete</button>
        </div>
      ))}
    </div>
  )
}

export default Reviews
