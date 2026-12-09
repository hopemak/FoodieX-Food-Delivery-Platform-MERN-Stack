import React, { useState, useEffect } from 'react';
import './Header.css';
import axios from 'axios';
import { API_URL } from '../../config';
import { useLang } from '../../i18n/LanguageContext';
import { useSettings } from '../../context/SettingsContext';
import header_img from '../../assets/header_img.png';

const Header = () => {
  const { t } = useLang();
  const settings = useSettings();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    axios.get(`${API_URL}/api/dashboard/public`)
      .then(res => setStats(res.data))
      .catch(() => {});
  }, []);

  const ordersServed = stats ? stats.ordersServed.toLocaleString() : '—';
  const avgRating = stats && stats.avgRating > 0 ? `${stats.avgRating} ★` : 'New!';
  const deliveryTime = (settings.deliveryTime || '30 - 60 minutes').split('-')[0].trim();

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
            <span className="header-stat-number">{ordersServed}</span>
            <span className="header-stat-label">Orders Served</span>
          </div>
          <div className="header-stat">
            <span className="header-stat-number">{avgRating}</span>
            <span className="header-stat-label">Avg Rating</span>
          </div>
          <div className="header-stat">
            <span className="header-stat-number">{deliveryTime}</span>
            <span className="header-stat-label">Avg Delivery</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Header;
