import React from 'react'
import './footer.css'
import { useLang } from '../../i18n/LanguageContext'
import { assets } from '../../assets/assets'
import logo_light from '../../assets/logo-light.png'
import { CAFE } from '../../cafeInfo'

const Footer = () => {
  const { t } = useLang()
  return (
    <div className='footer' id='footer'>
      <div className="footer-content">
        <div className="footer-content-left">
            <img src={logo_light} alt="Woliso Lewi Cafe" />
            <p>Fresh coffee, good food and warm hospitality from Woliso Lewi Cafe, delivered to your door.</p>
            <div className="footer-social-icons">
                <img src={assets.facebook_icon} alt="Facebook" />
                <img src={assets.twitter_icon} alt="Twitter" />
                <img src={assets.linkedin_icon} alt="Linkedin" />
            </div>
        </div>
        <div className="footer-content-center">
            <h2>LEWI CAFE</h2>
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
                <li>{CAFE.phone}</li>
                <li>{CAFE.email}</li>
            </ul>
        </div>
      </div>
      <hr />
      <p className="footer-copyright">Copyright 2026 © Woliso Lewi Cafe - All Rights Reserved.</p>
    </div>
  )
}

export default Footer