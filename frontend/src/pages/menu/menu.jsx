import React from 'react';
import './menu.css' // Make sure this file exists in the same folder!
import { menu_list } from '../../assets/assets';
import { useLang } from '../../i18n/LanguageContext';

// FIXED: Renamed function from ExploreMenu to Menu
const Menu = ({ category, setCategory }) => {
  const { t } = useLang();
  return (
    <div className='explore-menu' id='explore-menu'>
      <h1>{t('exploreMenu')}</h1>
      <p className='explore-menu-text'>{t('exploreText')}</p>
      <div className="explore-menu-list">
        {menu_list.map((item, index) => {
          return (
            <div 
              onClick={() => setCategory(prev => prev === item.menu_name ? "All" : item.menu_name)} 
              key={index} 
              className='explore-menu-list-item'
            >
              <img className={category === item.menu_name ? "active" : ""} src={item.menu_image} alt="" />
              <p>{item.menu_name}</p>
            </div>
          )
        })}
      </div>
      <hr />
    </div>
  );
};

// FIXED: Exporting Menu
export default Menu;
