import React, { useEffect, useState } from 'react';
import './menu.css';
import axios from 'axios';
import { API_URL } from '../../config';
import { menu_list } from '../../assets/assets';
import { useLang } from '../../i18n/LanguageContext';

// Fallback images per category (used when no DB image is set)
const fallbackImages = Object.fromEntries(menu_list.map(m => [m.menu_name, m.menu_image]));

const Menu = ({ category, setCategory }) => {
  const { t } = useLang();
  const [cats, setCats] = useState(menu_list.map(m => ({ name: m.menu_name, menu_image: m.menu_image })));

  useEffect(() => {
    axios.get(`${API_URL}/api/categories`)
      .then(res => {
        const items = res.data.data || [];
        if (Array.isArray(items) && items.length > 0) {
          setCats(items.map((c, i) => ({
            name: c.name,
            menu_image: fallbackImages[c.name] || null,
          })));
        }
      })
      .catch(() => {}); // keep static fallback
  }, []);

  return (
    <div className='explore-menu' id='explore-menu'>
      <h1>{t('exploreMenu')}</h1>
      <p className='explore-menu-text'>{t('exploreText')}</p>
      <div className="explore-menu-list">
        {cats.map((item, index) => (
          <div
            onClick={() => setCategory(prev => prev === item.name ? "All" : item.name)}
            key={item.name || index}
            className='explore-menu-list-item'
          >
            <img
              className={category === item.name ? "active" : ""}
              src={item.menu_image}
              alt={item.name}
              onError={(e) => { e.currentTarget.style.visibility = 'hidden' }}
            />
            <p>{item.name}</p>
          </div>
        ))}
      </div>
      <hr />
    </div>
  );
};

export default Menu;
