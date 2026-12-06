import React, { useContext } from 'react' 
import './FoodDisplay.css'
import { StoreContext } from '../../context/StoreContext' 
import FoodItem from '../FoodItem/FoodItem'
import { useLang } from '../../i18n/LanguageContext'

const FoodDisplay = ({ category }) => {

  const { food_list, search } = useContext(StoreContext);
  const { t } = useLang();

  // This will help us see if 'search' is changing when you type
  console.log("Current Search Word:", search);

  return (
    <div className='food-display' id='food-display'>
      <h2>{t('topDishes')}</h2>
      <div className="food-display-list">
        {food_list.map((item, index) => {
          // I've ensured the logic is safe and checks the search variable
          if ((category === "All" || category === item.category) && 
              (item.name.toLowerCase().includes(search.toLowerCase()))) {
            return (
              <FoodItem 
                key={index} 
                id={item._id} 
                name={item.name} 
                description={item.description} 
                price={item.price} 
                image={item.image} 
              />
            )
          }
          return null; 
        })}
      </div>
    </div>
  )
}

export default FoodDisplay