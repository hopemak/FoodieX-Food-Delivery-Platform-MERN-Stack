import React, { useContext } from 'react'
import { StoreContext } from '../../context/StoreContext'
import FoodItem from '../../components/FoodItem/FoodItem'
import { useLang } from '../../i18n/LanguageContext'
import { useAuth } from '../../context/AuthContext'
import usePageTitle from '../../hooks/usePageTitle'

const Favorites = () => {
  usePageTitle('Favourites');
  const { food_list, favorites } = useContext(StoreContext)
  const { t } = useLang()
  const { user } = useAuth()
  const items = food_list.filter(f => favorites.includes(String(f._id)))

  return (
    <div className="food-display" style={{ padding: '30px 5%' }}>
      <h2>♥ {t('favorites')}</h2>
      {!user && <p>{t('loginToFavorite')}</p>}
      {user && items.length === 0 && <p>{t('noFavorites')}</p>}
      <div className="food-display-list">
        {items.map(item => (
          <FoodItem key={item._id} id={item._id} name={item.name} description={item.description} price={item.price} image={item.image} />
        ))}
      </div>
    </div>
  )
}

export default Favorites
