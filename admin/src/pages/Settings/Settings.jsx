import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { API_URL } from '../../config'
import { useAuth } from '../../context/AuthContext'
import './Settings.css'

const DAYS = [
  { n: 0, label: 'Sunday' }, { n: 1, label: 'Monday' }, { n: 2, label: 'Tuesday' },
  { n: 3, label: 'Wednesday' }, { n: 4, label: 'Thursday' }, { n: 5, label: 'Friday' },
  { n: 6, label: 'Saturday' },
]

const Settings = () => {
  const { token } = useAuth()
  const [form, setForm] = useState(null)
  const [msg, setMsg] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    axios.get(`${API_URL}/api/settings`)
      .then(res => setForm(res.data))
      .catch(() => setMsg('Could not load settings'))
  }, [])

  if (!form) return <div className="settings-page add"><h3>Settings</h3><p>Loading…</p></div>

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const setHours = (idx, field, value) => {
    const hours = [...(form.openHours || [])]
    hours[idx] = { ...hours[idx], [field]: value }
    setForm({ ...form, openHours: hours })
  }

  const addHoursRow = () => {
    setForm({ ...form, openHours: [...(form.openHours || []), { days: [1,2,3,4,5,6], open: '08:00', close: '20:00' }] })
  }

  const removeHoursRow = (idx) => {
    const hours = form.openHours.filter((_, i) => i !== idx)
    setForm({ ...form, openHours: hours })
  }

  const toggleDay = (idx, day) => {
    const hours = [...form.openHours]
    const days = new Set(hours[idx].days || [])
    days.has(day) ? days.delete(day) : days.add(day)
    hours[idx] = { ...hours[idx], days: [...days] }
    setForm({ ...form, openHours: hours })
  }

  const setZone = (idx, field, value) => {
    const zones = [...(form.deliveryZones || [])]
    zones[idx] = { ...zones[idx], [field]: field === 'fee' ? Number(value) : value }
    setForm({ ...form, deliveryZones: zones })
  }

  const save = async (e) => {
    e.preventDefault()
    setSaving(true)
    setMsg('')
    try {
      await axios.put(`${API_URL}/api/settings`, form, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setMsg('✅ Settings saved')
    } catch (err) {
      setMsg('❌ ' + (err.response?.data?.message || 'Save failed'))
    } finally { setSaving(false) }
  }

  return (
    <form className="settings-page add" onSubmit={save}>
      <h3>Cafe Settings</h3>

      <div className="settings-section">
        <h4>🏪 Basic Info</h4>
        <div className="settings-grid">
          <label>Cafe Name<input value={form.cafeName || ''} onChange={set('cafeName')} /></label>
          <label>Phone<input value={form.phone || ''} onChange={set('phone')} /></label>
          <label>Email<input type="email" value={form.email || ''} onChange={set('email')} /></label>
          <label>Address<input value={form.address || ''} onChange={set('address')} /></label>
          <label>Google Maps Query<input value={form.mapQuery || ''} onChange={set('mapQuery')} /></label>
          <label>Announcement (promo bar text)<input value={form.announcement || ''} onChange={set('announcement')} placeholder="e.g. Free delivery this weekend!" /></label>
        </div>
      </div>

      <div className="settings-section">
        <h4>🔗 Social Links</h4>
        <div className="settings-grid">
          <label>WhatsApp number<input value={form.whatsapp || ''} onChange={set('whatsapp')} placeholder="2519XXXXXXXX" /></label>
          <label>Telegram<input value={form.telegram || ''} onChange={set('telegram')} placeholder="@username" /></label>
          <label>Facebook URL<input value={form.facebook || ''} onChange={set('facebook')} /></label>
          <label>Instagram URL<input value={form.instagram || ''} onChange={set('instagram')} /></label>
          <label>TikTok URL<input value={form.tiktok || ''} onChange={set('tiktok')} /></label>
        </div>
      </div>

      <div className="settings-section">
        <h4>🕒 Open Hours</h4>
        {(form.openHours || []).map((slot, idx) => (
          <div key={idx} className="hours-row">
            <div className="hours-days">
              {DAYS.map(d => (
                <button
                  key={d.n}
                  type="button"
                  className={`day-chip ${(slot.days || []).includes(d.n) ? 'on' : ''}`}
                  onClick={() => toggleDay(idx, d.n)}
                >
                  {d.label.slice(0, 3)}
                </button>
              ))}
            </div>
            <input type="time" value={slot.open || ''} onChange={e => setHours(idx, 'open', e.target.value)} />
            <span>to</span>
            <input type="time" value={slot.close || ''} onChange={e => setHours(idx, 'close', e.target.value)} />
            <button type="button" className="remove-row-btn" onClick={() => removeHoursRow(idx)}>✕</button>
          </div>
        ))}
        <button type="button" className="add-row-btn" onClick={addHoursRow}>+ Add hours</button>
      </div>

      <div className="settings-section">
        <h4>🛵 Delivery</h4>
        <div className="settings-grid">
          <label>Delivery Time<input value={form.deliveryTime || ''} onChange={set('deliveryTime')} /></label>
          <label>Payment Method<input value={form.paymentMethod || ''} onChange={set('paymentMethod')} /></label>
          <label>Max items per order<input type="number" min="1" value={form.maxItemsPerOrder || 8} onChange={e => setForm({ ...form, maxItemsPerOrder: Number(e.target.value) })} /></label>
        </div>
        <h4 className="zones-title">Delivery Zones</h4>
        {(form.deliveryZones || []).map((z, idx) => (
          <div key={z.id || idx} className="zone-row">
            <input value={z.label || ''} onChange={e => setZone(idx, 'label', e.target.value)} placeholder="Zone label" />
            <input type="number" value={z.fee || 0} onChange={e => setZone(idx, 'fee', e.target.value)} placeholder="Fee" />
            <span>Birr</span>
          </div>
        ))}
      </div>

      {msg && <p className="settings-msg">{msg}</p>}
      <button type="submit" disabled={saving} className="settings-save-btn">
        {saving ? 'Saving…' : '💾 Save All Settings'}
      </button>
    </form>
  )
}

export default Settings
