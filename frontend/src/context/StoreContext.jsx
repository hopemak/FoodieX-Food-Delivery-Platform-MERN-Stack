import { createContext, useState, useEffect } from "react";
import axios from "axios";
import { API_URL } from "../config";
import { food_list as static_food_list } from "../assets/assets";

export const StoreContext = createContext(null);
const StoreContextProvider = (props) => {
    const [cartItems, setCartItems] = useState({});

    // Menu comes from the database; the static list is only a fallback
    const [food_list, setFoodList] = useState(static_food_list);
    const [foodLoading, setFoodLoading] = useState(true);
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
            .catch((err) => console.error("Could not load menu", err))
            .finally(() => setFoodLoading(false));
    }, []);
    
    // --- Added Search State Here ---
    const [search, setSearch] = useState(""); 

    // Average star rating per food, from customer reviews
    const [ratings, setRatings] = useState({});
    const refreshRatings = () => {
        axios.get(`${API_URL}/api/reviews/ratings`)
            .then((res) => setRatings(res.data || {}))
            .catch(() => {});
    };
    useEffect(() => { refreshRatings(); }, []);

    // Favorite foods of the signed-in customer (saved on the server)
    const [favorites, setFavorites] = useState([]);
    const authHeader = () => {
        try {
            const tk = localStorage.getItem("token");
            return tk ? { headers: { Authorization: `Bearer ${tk}` } } : null;
        } catch { return null; }
    };
    const refreshFavorites = () => {
        const h = authHeader();
        if (!h) { setFavorites([]); return; }
        axios.get(`${API_URL}/api/favorites`, h)
            .then((res) => setFavorites(res.data || []))
            .catch(() => {});
    };
    const toggleFavorite = async (foodId) => {
        const h = authHeader();
        if (!h) return false;
        try {
            const res = await axios.post(`${API_URL}/api/favorites/toggle`, { foodId }, h);
            setFavorites(res.data.favorites || []);
            return true;
        } catch { return false; }
    };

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
        favorites,
        toggleFavorite,
        refreshFavorites,
        food_list,
        cartItems,
        setCartItems,
        addToCart,
        removeFromCart,
        getTotalCartAmount,
        // --- Added these to the contextValue so other files can use them ---
        search,
        setSearch,
        clearCart,
        ratings,
        refreshRatings,
        foodLoading
    };

    return (
        <StoreContext.Provider value={contextValue}>
            {props.children}
        </StoreContext.Provider>
    );
};

export default StoreContextProvider;