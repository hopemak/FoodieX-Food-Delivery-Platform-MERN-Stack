import React, { useContext, useState } from 'react'
import './FoodItem.css'
import { assets } from '../../assets/assets'
import { formatBirr } from '../../config'
import ReviewsModal from '../Reviews/ReviewsModal'
import { useLang } from '../../i18n/LanguageContext'
import { StoreContext } from '../../context/StoreContext'
import { useToast } from '../Toast/Toast'

const FoodItem = ({ id, name, price, description, image }) => {
  const { cartItems, addToCart, removeFromCart, ratings, favorites, toggleFavorite } = useContext(StoreContext)
  const { t } = useLang()
  const { show } = useToast()
  const [showReviews, setShowReviews] = useState(false)

  const isFav = favorites.includes(String(id))
  const r = ratings?.[id]

  const handleAddToCart = () => {
    addToCart(id)
    show(`${name} added to cart`, 'success', 2000)
  }

  const onHeart = async () => {
    const ok = await toggleFavorite(id)
    if (!ok) {
      show(t('loginToFavorite'), 'info')
    } else {
      show(isFav ? 'Removed from favorites' : `${name} saved to favorites`, isFav ? 'info' : 'success', 2000)
    }
  }

  return (
    <div className='food-item'>
      <div className="food-item-img-container">
        <img className='food-item-image' src={image} alt={name} />
        <button type="button" className={isFav ? 'heart-btn on' : 'heart-btn'} onClick={onHeart} aria-label="favorite">
          {isFav ? '♥' : '♡'}
        </button>

        {!cartItems[id]
          ? <img className='add' onClick={handleAddToCart} src={assets.add_icon_white} alt="Add" />
          : <div className='food-item-counter'>
              <img onClick={() => removeFromCart(id)} src={assets.remove_icon_red} alt="Remove" />
              <p>{cartItems[id]}</p>
              <img onClick={handleAddToCart} src={assets.add_icon_green} alt="Add more" />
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

export default FoodItem
