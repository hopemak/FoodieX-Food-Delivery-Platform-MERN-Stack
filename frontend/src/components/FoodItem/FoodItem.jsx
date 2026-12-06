import React, { useContext, useState } from 'react'
import './FoodItem.css'
import { assets } from '../../assets/assets'
import { formatBirr } from '../../config'
import ReviewsModal from '../Reviews/ReviewsModal'
import { useLang } from '../../i18n/LanguageContext'
import { StoreContext } from '../../context/StoreContext' // Fixed Path

const FoodItem = ({ id, name, price, description, image }) => {
  
  // Connect to the "Brain"
  const { cartItems, addToCart, removeFromCart, ratings } = useContext(StoreContext);
  const { favorites, toggleFavorite } = useContext(StoreContext);
  const isFav = favorites.includes(String(id));
  const onHeart = async () => {
    const ok = await toggleFavorite(id);
    if (!ok) alert(t('loginToFavorite'));
  };
  const { t } = useLang();
  const [showReviews, setShowReviews] = useState(false);
  const r = ratings?.[id];

  return (
    <div className='food-item'>
      <div className="food-item-img-container">
        <img className='food-item-image' src={image} alt="" />
        <button type="button" className={isFav ? 'heart-btn on' : 'heart-btn'} onClick={onHeart} aria-label="favorite">{isFav ? '♥' : '♡'}</button>
        
        {/* ADDED THIS: The icon logic */}
        {!cartItems[id]
            ? <img className='add' onClick={() => addToCart(id)} src={assets.add_icon_white} alt="" />
            : <div className='food-item-counter'>
                <img onClick={() => removeFromCart(id)} src={assets.remove_icon_red} alt="" />
                <p>{cartItems[id]}</p>
                <img onClick={() => addToCart(id)} src={assets.add_icon_green} alt="" />
              </div>
        }
      </div>

      <div className="food-item-info">
        <div className="food-item-name-rating">
          <p>{name}</p>
          <button type="button" className="rating-btn" onClick={() => setShowReviews(true)}>
            {r ? `★ ${r.avg.toFixed(1)} (${r.count})` : `☆ ${t('newItem')}`}
          </button>
        </div>
        <p className="food-item-desc">{description}</p>
        {showReviews && <ReviewsModal id={id} name={name} onClose={() => setShowReviews(false)} />}
        <p className="food-item-price">{formatBirr(price)}</p>
      </div>
    </div>
  )
}

export default FoodItem;