import React from 'react'
import { CAFE } from '../../cafeInfo'
import { useLang } from '../../i18n/LanguageContext'

const ContactSection = () => {
  const { t } = useLang()
  return (
    <section className="contact-section" id="contact">
      <h2>{t('visitUs')}</h2>
      <div className="contact-grid">
        <div className="contact-card">
          <h3>{t('location')}</h3>
          <p>{CAFE.address}</p>
          <a href={CAFE.mapsLink} target="_blank" rel="noreferrer">{t('openMaps')}</a>
        </div>
        <div className="contact-card">
          <h3>{t('hours')}</h3>
          {CAFE.hours.map(([days, time]) => (
            <p key={days}><b>{days}</b><br />{time}</p>
          ))}
        </div>
        <div className="contact-card">
          <h3>{t('contact')}</h3>
          <p><a href={`tel:${CAFE.phone.replace(/[^+\d]/g, '')}`}>{CAFE.phone}</a></p>
          <p><a href={`mailto:${CAFE.email}`}>{CAFE.email}</a></p>
        </div>
      </div>
    </section>
  )
}

export default ContactSection
