import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { CAFE, OPEN_HOURS as STATIC_HOURS, DELIVERY_INFO, SOCIAL as STATIC_SOCIAL, MAP_QUERY as STATIC_MAP, TIKTOK_VIDEO, GALLERY } from '../../cafeInfo'
import logo from '../../assets/logo.png'
import { DELIVERY_ZONES as STATIC_ZONES, MAX_ITEMS_PER_ORDER as STATIC_MAX, API_URL, formatBirr } from '../../config'
import { useSettings } from '../../context/SettingsContext'
import { useLang } from '../../i18n/LanguageContext'

const toMin = (s) => { const [h, m] = s.split(':').map(Number); return h * 60 + m }

const Contact = () => {
  const { t } = useLang()
  const settings = useSettings()

  const OPEN_HOURS = (settings.openHours && settings.openHours.length > 0) ? settings.openHours : STATIC_HOURS
  const CAFE = {
    name: settings.cafeName || 'Woliso Lewi Cafe',
    phone: settings.phone || '',
    email: settings.email || '',
    address: settings.address || '',
    hours: (() => {
      if (OPEN_HOURS.length === 0) return [['Monday - Saturday', '7:00 AM - 9:00 PM'], ['Sunday', '8:00 AM - 8:00 PM']]
      const fmt = (hhmm) => {
        const [h, m] = hhmm.split(':').map(Number)
        const ampm = h >= 12 ? 'PM' : 'AM'
        const h12 = h % 12 || 12
        return m ? `${h12}:${String(m).padStart(2,'0')} ${ampm}` : `${h12} ${ampm}`
      }
      const names = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
      return OPEN_HOURS.map(slot => {
        const dayNames = slot.days.map(d => names[d] || '')
        const label = dayNames.length > 2 ? `${dayNames[0]} - ${dayNames[dayNames.length - 1]}` : dayNames.join(', ')
        return [label, `${fmt(slot.open)} - ${fmt(slot.close)}`]
      })
    })(),
  }
  const MAP_QUERY = settings.mapQuery || STATIC_MAP
  const SOCIAL = {
    whatsapp: settings.whatsapp || '',
    telegram: settings.telegram ? `https://t.me/${settings.telegram.replace('@','')}` : '',
    facebook: settings.facebook || '',
    instagram: settings.instagram || '',
    tiktok: settings.tiktok || '',
  }
  const DELIVERY_ZONES = (settings.deliveryZones && settings.deliveryZones.length > 0) ? settings.deliveryZones : STATIC_ZONES
  const DELIVERY = {
    time: settings.deliveryTime || DELIVERY_INFO.time,
    payment: settings.paymentMethod || DELIVERY_INFO.payment,
  }
  const MAX_ITEMS_PER_ORDER = settings.maxItemsPerOrder || STATIC_MAX

  const isOpenNow = () => {
    const n = new Date()
    const slot = OPEN_HOURS.find(o => o.days.includes(n.getDay()))
    const mins = n.getHours() * 60 + n.getMinutes()
    return Boolean(slot) && mins >= toMin(slot.open) && mins < toMin(slot.close)
  }
  const open = isOpenNow()

  const [form, setForm] = useState({ name: '', phone: '', email: '', message: '', website: '' })
  const [status, setStatus] = useState('')
  const [sending, setSending] = useState(false)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setSending(true)
    setStatus('')
    try {
      await axios.post(`${API_URL}/api/contact`, form)
      setStatus('ok')
      setForm({ name: '', phone: '', email: '', message: '', website: '' })
    } catch (err) {
      setStatus(err.response?.data?.message || t('sentErr'))
    } finally {
      setSending(false)
    }
  }

  const tel = `tel:${CAFE.phone.replace(/[^+\d]/g, '')}`
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(MAP_QUERY)}`

  return (
    <div className="contact-page">
      <div className="contact-hero">
        <img className="contact-logo" src={logo} alt="Woliso Lewi Cafe" />
        <h1>{t('contactTitle')}</h1>
        <p>{t('contactSub')}</p>
        <div className="contact-actions">
          <a className="cbtn" href={tel}>📞 {t('callUs')}</a>
          <a className="cbtn" href={directions} target="_blank" rel="noreferrer">📍 {t('directions')}</a>
          {SOCIAL.whatsapp && <a className="cbtn" href={`https://wa.me/${SOCIAL.whatsapp}`} target="_blank" rel="noreferrer">💬 WhatsApp</a>}
          {SOCIAL.telegram && <a className="cbtn" href={SOCIAL.telegram} target="_blank" rel="noreferrer">✈️ Telegram</a>}
          {SOCIAL.facebook && <a className="cbtn" href={SOCIAL.facebook} target="_blank" rel="noreferrer">Facebook</a>}
          {SOCIAL.instagram && <a className="cbtn" href={SOCIAL.instagram} target="_blank" rel="noreferrer">Instagram</a>}
          {(SOCIAL.tiktok || TIKTOK_VIDEO) && <a className="cbtn" href={SOCIAL.tiktok || TIKTOK_VIDEO} target="_blank" rel="noreferrer">🎵 TikTok</a>}
        </div>
      </div>

      <div className="contact-main">
        <div className="contact-info">
          <div className="info-card">
            <h3>📍 {t('location')}</h3>
            <p>{CAFE.address}</p>
            <p>📞 <a href={tel}>{CAFE.phone}</a></p>
            <p>✉️ <a href={`mailto:${CAFE.email}`}>{CAFE.email}</a></p>
          </div>
          <div className="info-card">
            <h3>🕒 {t('hours')} <span className={open ? 'badge open' : 'badge closed'}>{open ? t('openNow') : t('closedNow')}</span></h3>
            {CAFE.hours.map(([days, time]) => (
              <p key={days}><b>{days}</b><br />{time}</p>
            ))}
          </div>
        </div>
        <div className="contact-map">
          <iframe
            title="map"
            src={`https://www.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          ></iframe>
        </div>
      </div>

      {(GALLERY.length > 0 || TIKTOK_VIDEO) && (
        <div className="info-card wide">
          <h3>📸 {t('ourCafe')}</h3>
          {GALLERY.length > 0 && (
            <div className="gallery">
              {GALLERY.map((src) => (
                <img key={src} src={src} alt="Woliso Lewi Cafe" loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none' }} />
              ))}
            </div>
          )}
          {TIKTOK_VIDEO && (() => {
            const id = (TIKTOK_VIDEO.match(/video\/(\d+)/) || [])[1]
            return id ? (
              <div className="tiktok-box">
                <iframe title="TikTok" src={`https://www.tiktok.com/embed/v2/${id}`} allowFullScreen loading="lazy"></iframe>
              </div>
            ) : null
          })()}
          {(SOCIAL.tiktok || TIKTOK_VIDEO) && (
            <p><a className="cbtn" href={SOCIAL.tiktok || TIKTOK_VIDEO} target="_blank" rel="noreferrer">🎵 {t('watchTiktok')}</a></p>
          )}
        </div>
      )}

      <div className="info-card wide">
        <h3>🛵 {t('deliveryInfo')}</h3>
        <table className="zone-table">
          <thead><tr><th>{t('area')}</th><th>{t('fee')}</th></tr></thead>
          <tbody>
            {DELIVERY_ZONES.map(z => (<tr key={z.id}><td>{z.label}</td><td>{formatBirr(z.fee)}</td></tr>))}
          </tbody>
        </table>
        <p>⏱ {t('deliveryTime')}: <b>{DELIVERY.time}</b></p>
        <p>💵 {t('paymentMethod')}: <b>{DELIVERY.payment}</b></p>
        <p>🧺 {t('maxItems')}: <b>{MAX_ITEMS_PER_ORDER}</b></p>
        <p><Link to="/my-orders">{t('trackOrder')} →</Link></p>
      </div>

      <div className="info-card wide">
        <h3>❓ {t('faqTitle')}</h3>
        {[1, 2, 3, 4].map(n => (
          <details key={n} className="faq">
            <summary>{t(`faq${n}q`)}</summary>
            <p>{t(`faq${n}a`)}</p>
          </details>
        ))}
      </div>

      <form className="info-card wide contact-form" onSubmit={submit}>
        <h3>✉️ {t('sendMessage')}</h3>
        <input type="text" placeholder={t('yourName')} value={form.name} onChange={set('name')} required minLength="2" maxLength="80" />
        <div className="two-fields">
          <input type="tel" placeholder={t('phoneLabel')} value={form.phone} onChange={set('phone')} />
          <input type="email" placeholder={t('yourEmail')} value={form.email} onChange={set('email')} />
        </div>
        <textarea rows="5" placeholder={t('msgLabel')} value={form.message} onChange={set('message')} required minLength="5" maxLength="1000" />
        <input type="text" name="website" value={form.website} onChange={set('website')} tabIndex="-1" autoComplete="off" style={{ position: 'absolute', left: '-9999px', opacity: 0 }} aria-hidden="true" />
        <button type="submit" disabled={sending}>{sending ? t('sending') : t('send')}</button>
        {status === 'ok' && <p className="form-ok">{t('sentOk')}</p>}
        {status && status !== 'ok' && <p className="form-err">{status}</p>}
      </form>
    </div>
  )
}

export default Contact
