import React, { useContext, useEffect, useState } from 'react'
import axios from 'axios'
import { API_URL } from '../../config'
import { useAuth } from '../../context/AuthContext'
import { StoreContext } from '../../context/StoreContext'
import { useLang } from '../../i18n/LanguageContext'

const Stars = ({ n }) => <span className="stars">{'★'.repeat(n)}{'☆'.repeat(5 - n)}</span>

const ReviewsModal = ({ id, name, onClose }) => {
  const { user, token } = useAuth()
  const { refreshRatings } = useContext(StoreContext)
  const { t } = useLang()
  const [reviews, setReviews] = useState([])
  const [can, setCan] = useState(false)
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [msg, setMsg] = useState('')

  const load = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/reviews/food/${id}`)
      setReviews(res.data)
    } catch { /* ignore */ }
  }

  useEffect(() => {
    load()
    if (token) {
      axios.get(`${API_URL}/api/reviews/can/${id}`, { headers: { Authorization: `Bearer ${token}` } })
        .then(res => {
          setCan(res.data.canReview)
          if (res.data.mine) { setRating(res.data.mine.rating); setComment(res.data.mine.comment || '') }
        })
        .catch(() => {})
    }
  }, [id, token])

  const submit = async (e) => {
    e.preventDefault()
    setMsg('')
    try {
      await axios.post(`${API_URL}/api/reviews`, { foodId: id, rating, comment }, { headers: { Authorization: `Bearer ${token}` } })
      setMsg('✓')
      await load()
      refreshRatings()
    } catch (err) {
      setMsg(err.response?.data?.message || 'Error')
    }
  }

  return (
    <div className="reviews-overlay" onClick={onClose}>
      <div className="reviews-box" onClick={(e) => e.stopPropagation()}>
        <div className="reviews-head">
          <h3>{name} - {t('reviews')}</h3>
          <span className="reviews-close" onClick={onClose}>✕</span>
        </div>
        <div className="reviews-list">
          {reviews.length === 0 && <p>{t('noReviews')}</p>}
          {reviews.map(r => (
            <div key={r._id} className="review-item">
              <b>{r.userName || '-'}</b> <Stars n={r.rating} />
              {r.comment && <p>{r.comment}</p>}
              <small>{new Date(r.createdAt).toLocaleDateString()}</small>
            </div>
          ))}
        </div>
        {user && can && (
          <form onSubmit={submit} className="review-form">
            <label>{t('yourRating')}
              <select value={rating} onChange={(e) => setRating(Number(e.target.value))}>
                {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{'★'.repeat(n)} ({n})</option>)}
              </select>
            </label>
            <textarea rows="3" maxLength="500" placeholder={t('yourComment')} value={comment} onChange={(e) => setComment(e.target.value)} />
            <button type="submit">{t('submitReview')}</button>
            {msg && <p className="promo-msg">{msg}</p>}
          </form>
        )}
      </div>
    </div>
  )
}

export default ReviewsModal
