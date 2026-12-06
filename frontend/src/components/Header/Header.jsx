import React from 'react';
import './Header.css';
import { useLang } from '../../i18n/LanguageContext';
import header_img from '../../assets/header_img.png';

const Header = () => {
  const { t } = useLang();
  return (
    <div className='header' style={{ backgroundImage: `url(${header_img})` }}>
      <div className="header-contents">
        <h2>{t('heroTitle')}</h2>
        <p>{t('heroText')}</p>
        <a href="#explore-menu" style={{textDecoration:'none'}}>
          <button>{t('viewMenu')} →</button>
        </a>
        <div className="header-stats">
          <div className="header-stat">
            <span className="header-stat-number">2,400+</span>
            <span className="header-stat-label">Orders Served</span>
          </div>
          <div className="header-stat">
            <span className="header-stat-number">4.9 ★</span>
            <span className="header-stat-label">Avg Rating</span>
          </div>
          <div className="header-stat">
            <span className="header-stat-number">30 min</span>
            <span className="header-stat-label">Avg Delivery</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Header;
