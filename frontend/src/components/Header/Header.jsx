import React, { useState, useEffect } from 'react';
import './Header.css';
import axios from 'axios';
import { API_URL } from '../../config';
import { useLang } from '../../i18n/LanguageContext';
import header_img from '../../assets/header_img.png';

const Header = () => {
  const { t } = useLang();
  const [avg, setAvg] = useState(null)
  useEffect(() => {
    axios.get(`${API_URL}/api/service-ratings/stats`)
      .then(res => { if (res.data.count > 0) setAvg(res.data.avgOverall) })
      .catch(() => {})
  }, [])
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
            <span className="header-stat-number">{avg ? `${avg} ★` : 'New!'}</span>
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
