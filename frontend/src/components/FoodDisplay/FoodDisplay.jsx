import React, { useContext } from 'react'
import './FoodDisplay.css'
import { StoreContext } from '../../context/StoreContext'
import FoodItem from '../FoodItem/FoodItem'
import { useLang } from '../../i18n/LanguageContext'

const FoodSkeleton = () => (
  <div className="food-skeleton">
    <div className="food-skeleton-img" />
    <div className="food-skeleton-body">
      <div className="food-skeleton-line wide" />
      <div className="food-skeleton-line" />
      <div className="food-skeleton-line short" />
    </div>
  </div>
)

const FoodDisplay = ({ category }) => {
  const { food_list, search, foodLoading } = useContext(StoreContext)
  const { t } = useLang()

  const filtered = food_list.filter(item =>
    item.available !== false &&
    (category === 'All' || category === item.category) &&
    item.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className='food-display' id='food-display'>
      <h2>{t('topDishes')}</h2>

      {/* Skeleton while loading */}
      {foodLoading && (
        <div className="food-display-list">
          {[...Array(8)].map((_, i) => <FoodSkeleton key={i} />)}
        </div>
      )}

      {/* Empty search result */}
      {!foodLoading && filtered.length === 0 && (
        <div className="food-display-empty">
          <span>🔍</span>
          <p>No dishes found{search ? ` for "${search}"` : ' in this category'}.</p>
          <small>Try a different search or category.</small>
        </div>
      )}

      {!foodLoading && (
        <div className="food-display-list">
          {filtered.map((item) => (
            <FoodItem
              key={item._id}
              id={item._id}
              name={item.name}
              description={item.description}
              price={item.price}
              image={item.image}
              nameAm={item.nameAm || ''}
              nameOm={item.nameOm || ''}
              descAm={item.descAm || ''}
              descOm={item.descOm || ''}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default FoodDisplay
