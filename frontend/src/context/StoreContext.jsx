import { createContext, useState, useEffect } from "react";
import axios from "axios";
import { API_URL } from "../config";
import { food_list as static_food_list } from "../assets/assets";

export const StoreContext = createContext(null);
const StoreContextProvider = (props) => {
    const [cartItems, setCartItems] = useState({});

    // Menu comes from the database; the static list is only a fallback
    const [food_list, setFoodList] = useState(static_food_list);
    useEffect(() => {
        axios.get(`${API_URL}/api/food/list`)
            .then((res) => {
                const items = res.data.data || res.data;
                if (Array.isArray(items) && items.length > 0) {
                    setFoodList(items.map((f) => ({
                        ...f,
                        image: f.image && !String(f.image).startsWith("http") && !String(f.image).startsWith("/")
                            ? `${API_URL}/images/${f.image}`
                            : f.image,
                    })));
                }
            })
            .catch((err) => console.error("Could not load menu", err));
    }, []);
    
    // --- Added Search State Here ---
    const [search, setSearch] = useState(""); 

    const clearCart = () => {
        setCartItems({});
    };

    const addToCart = (itemId) => {
        if (!cartItems[itemId]) {
            setCartItems((prev) => ({ ...prev, [itemId]: 1 }));
        } else {
            setCartItems((prev) => ({ ...prev, [itemId]: prev[itemId] + 1 }));
        }
    };

    const removeFromCart = (itemId) => {
        setCartItems((prev) => ({ ...prev, [itemId]: prev[itemId] - 1 }));
    };

    const getTotalCartAmount = () => {
        let totalAmount = 0;
        for (const item in cartItems) {
            if (cartItems[item] > 0) {
                let itemInfo = food_list.find((product) => product._id === item);
                if (itemInfo) {
                    totalAmount += itemInfo.price * cartItems[item];
                }
            }
        }
        return totalAmount;
    };

    const contextValue = {
        food_list,
        cartItems,
        setCartItems,
        addToCart,
        removeFromCart,
        getTotalCartAmount,
        // --- Added these to the contextValue so other files can use them ---
        search,
        setSearch,
        clearCart
    };

    return (
        <StoreContext.Provider value={contextValue}>
            {props.children}
        </StoreContext.Provider>
    );
};

export default StoreContextProvider;