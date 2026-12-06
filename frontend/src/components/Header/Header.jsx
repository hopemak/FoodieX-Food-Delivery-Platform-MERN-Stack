import React from 'react';
import './Header.css';
import { useLang } from '../../i18n/LanguageContext';
// 1. Import the image (adjust the path to where your image actually is)
import header_img from '../../assets/header_img.png'; 

const Header = () => {
  const { t } = useLang();
  return (
    // 2. Apply it as an inline style
    <div className='header' style={{ backgroundImage: `url(${header_img})` }}>
      <div className="header-contents">
        <h2>{t('heroTitle')}</h2>
        <p>{t('heroText')}</p>
        <button>{t('viewMenu')}</button>
      </div>
    </div>
  );
};

export default Header;