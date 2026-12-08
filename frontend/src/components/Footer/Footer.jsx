import React from 'react'
import './footer.css'
import { useLang } from '../../i18n/LanguageContext'
import { assets } from '../../assets/assets'
import logo_light from '../../assets/logo-light.png'
import { useSettings } from '../../context/SettingsContext'

const Footer = () => {
  const { t } = useLang()
  const settings = useSettings()
  return (
    <div className='footer' id='footer'>
      <div className="footer-content">
        <div className="footer-content-left">
            <img src={logo_light} alt={settings.cafeName || 'Woliso Lewi Cafe'} />
            <p>Fresh coffee, good food and warm hospitality from {settings.cafeName || 'Woliso Lewi Cafe'}, delivered to your door.</p>
            <div className="footer-social-icons">
                {settings.facebook && <a href={settings.facebook} target="_blank" rel="noreferrer"><img src={assets.facebook_icon} alt="Facebook" /></a>}
                {settings.instagram && <a href={settings.instagram} target="_blank" rel="noreferrer"><img src={assets.twitter_icon} alt="Instagram" /></a>}
                {settings.tiktok && <a href={settings.tiktok} target="_blank" rel="noreferrer"><img src={assets.linkedin_icon} alt="TikTok" /></a>}
            </div>
        </div>
        <div className="footer-content-center">
            <h2>{(settings.cafeName || 'LEWI CAFE').toUpperCase()}</h2>
            <ul>
                <li>{t('home')}</li>
                <li>{t('aboutUs')}</li>
                <li>{t('delivery')}</li>
                <li>{t('privacy')}</li>
            </ul>
        </div>
        <div className="footer-content-right">
            <h2>{t('getInTouch')}</h2>
            <ul>
                <li>{settings.phone}</li>
                <li>{settings.email}</li>
            </ul>
        </div>
      </div>
      <hr />
      <p className="footer-copyright">Copyright 2026 © {settings.cafeName || 'Woliso Lewi Cafe'} - All Rights Reserved.</p>
    </div>
  )
}

export default Footer