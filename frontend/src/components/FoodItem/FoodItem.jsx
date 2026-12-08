import React, { useContext, useState } from 'react'
import './FoodItem.css'
import { assets } from '../../assets/assets'
import { formatBirr, MAX_ITEMS_PER_ORDER as STATIC_MAX } from '../../config'
import { useSettings } from '../../context/SettingsContext'
import ReviewsModal from '../Reviews/ReviewsModal'
import { useLang } from '../../i18n/LanguageContext'
import { StoreContext } from '../../context/StoreContext'
import { useToast } from '../Toast/Toast'

const FoodItem = ({ id, name, price, description, image, nameAm = '', nameOm = '', descAm = '', descOm = '' }) => {
  const { cartItems, addToCart, removeFromCart, ratings, favorites, toggleFavorite } = useContext(StoreContext)
  const { t, lang } = useLang()
  const { show } = useToast()
  const [showReviews, setShowReviews] = useState(false)
  const settings = useSettings()
  const MAX_ITEMS_PER_ORDER = settings.maxItemsPerOrder || STATIC_MAX
  const MAX_PER_ITEM = MAX_ITEMS_PER_ORDER

  const displayName = (lang === 'am' && nameAm) ? nameAm : (lang === 'om' && nameOm) ? nameOm : name
  const displayDesc = (lang === 'am' && descAm) ? descAm : (lang === 'om' && descOm) ? descOm : description

  const isFav = favorites.includes(String(id))
  const r = ratings?.[id]
  const qty = cartItems[id] || 0

  // Total items currently in cart
  const totalInCart = Object.values(cartItems).reduce((n, q) => n + (q > 0 ? q : 0), 0)
  const atTotalLimit = totalInCart >= MAX_ITEMS_PER_ORDER
  const atItemLimit  = qty >= MAX_PER_ITEM

  const handleAddToCart = () => {
    if (atTotalLimit) {
      show(`Cart is full — max ${MAX_ITEMS_PER_ORDER} items per order`, 'error', 3000)
      return
    }
    if (atItemLimit) {
      show(`Max ${MAX_PER_ITEM} of the same item`, 'error', 3000)
      return
    }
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

        {qty === 0
          ? (
            <img
              className={`add${atTotalLimit ? ' add-disabled' : ''}`}
              onClick={handleAddToCart}
              src={assets.add_icon_white}
              alt="Add"
              title={atTotalLimit ? `Max ${MAX_ITEMS_PER_ORDER} items per order` : 'Add to cart'}
            />
          )
          : (
            <div className='food-item-counter'>
              <img onClick={() => removeFromCart(id)} src={assets.remove_icon_red} alt="Remove" />
              <p>{qty}</p>
              <img
                onClick={handleAddToCart}
                src={assets.add_icon_green}
                alt="Add more"
                style={{ opacity: atTotalLimit || atItemLimit ? 0.4 : 1, cursor: atTotalLimit || atItemLimit ? 'not-allowed' : 'pointer' }}
                title={atTotalLimit ? `Max ${MAX_ITEMS_PER_ORDER} items total` : atItemLimit ? `Max ${MAX_PER_ITEM} of same item` : ''}
              />
            </div>
          )
        }
      </div>

      <div className="food-item-info">
        <div className="food-item-name-rating">
          <p>{displayName}</p>
          <button type="button" className="rating-btn" onClick={() => setShowReviews(true)}>
            {r ? `★ ${r.avg.toFixed(1)} (${r.count})` : `☆ ${t('newItem')}`}
          </button>
        </div>
        <p className="food-item-desc">{displayDesc}</p>
        {showReviews && <ReviewsModal id={id} name={name} onClose={() => setShowReviews(false)} />}
        <p className="food-item-price">{formatBirr(price)}</p>
      </div>
    </div>
  )
}

export default FoodItem
