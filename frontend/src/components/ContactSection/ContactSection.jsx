import React from 'react'
import { useLang } from '../../i18n/LanguageContext'
import { useSettings } from '../../context/SettingsContext'

const ContactSection = () => {
  const { t } = useLang()
  const settings = useSettings()

  const hours = (settings.openHours && settings.openHours.length > 0)
    ? settings.openHours.map(slot => {
        const names = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
        const dayNames = slot.days.map(d => names[d] || '')
        const label = dayNames.length > 2
          ? `${dayNames[0]} - ${dayNames[dayNames.length - 1]}`
          : dayNames.join(', ')
        const fmt = (hhmm) => {
          const [h, m] = hhmm.split(':').map(Number)
          const ampm = h >= 12 ? 'PM' : 'AM'
          const h12 = h % 12 || 12
          return m ? `${h12}:${String(m).padStart(2,'0')} ${ampm}` : `${h12} ${ampm}`
        }
        return [label, `${fmt(slot.open)} - ${fmt(slot.close)}`]
      })
    : [['Monday - Saturday', '7:00 AM - 9:00 PM'], ['Sunday', '8:00 AM - 8:00 PM']]

  return (
    <section className="contact-section" id="contact">
      <h2>{t('visitUs')}</h2>
      <div className="contact-grid">
        <div className="contact-card">
          <h3>{t('location')}</h3>
          <p>{settings.address || 'Woliso, Oromia, Ethiopia'}</p>
          <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.mapQuery || 'Woliso, Ethiopia')}`} target="_blank" rel="noreferrer">{t('openMaps')}</a>
        </div>
        <div className="contact-card">
          <h3>{t('hours')}</h3>
          {hours.map(([days, time]) => (
            <p key={days}><b>{days}</b><br />{time}</p>
          ))}
        </div>
        <div className="contact-card">
          <h3>{t('contact')}</h3>
          <p><a href={`tel:${(settings.phone || '').replace(/[^+\d]/g, '')}`}>{settings.phone}</a></p>
          <p><a href={`mailto:${settings.email}`}>{settings.email}</a></p>
        </div>
      </div>
    </section>
  )
}

export default ContactSection
