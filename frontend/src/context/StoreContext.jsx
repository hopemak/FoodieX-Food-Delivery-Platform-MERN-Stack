import { createContext, useState, useEffect } from "react";
import axios from "axios";
import { API_URL } from "../config";
import { food_list as static_food_list } from "../assets/assets";

export const StoreContext = createContext(null);

const CART_KEY = "foodiex_cart";

const loadCart = () => {
  try {
    const saved = localStorage.getItem(CART_KEY);
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
};

const saveCart = (cart) => {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch {}
};

const StoreContextProvider = (props) => {
  const [cartItems, setCartItemsState] = useState(loadCart);

  // Wrap setCartItems so every change is also persisted
  const setCartItems = (value) => {
    const next = typeof value === "function" ? value(cartItems) : value;
    setCartItemsState(next);
    saveCart(next);
  };

  // Menu comes from the database; the static list is only a fallback
  const [food_list, setFoodList] = useState(static_food_list);
  const [foodLoading, setFoodLoading] = useState(true);

  // Keep Render's free-tier backend warm — ping every 10 minutes to avoid 50s cold starts
  useEffect(() => {
    const ping = () => axios.get(`${API_URL}/`).catch(() => {});
    ping();
    const id = setInterval(ping, 10 * 60 * 1000);
    return () => clearInterval(id);
  }, []);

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

  const [search, setSearch] = useState("");

  // Average star rating per food, from customer reviews
  const [ratings, setRatings] = useState({});
  const refreshRatings = () => {
    axios.get(`${API_URL}/api/reviews/ratings`)
      .then((res) => setRatings(res.data || {}))
      .catch(() => {});
  };
  useEffect(() => { refreshRatings(); }, []);

  // Favorites
  const [favorites, setFavorites] = useState([]);

  const authHeader = () => {
    // Use the globally set axios auth header (kept in sync by AuthContext)
    const auth = axios.defaults.headers.common["Authorization"];
    if (auth) return { headers: { Authorization: auth } };
    // Fallback: read directly from localStorage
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
      .catch((err) => console.error("refreshFavorites failed:", err.response?.data || err.message));
  };

  // Load favorites on mount + re-load when token appears/changes
  useEffect(() => {
    refreshFavorites();
    // Listen for storage events (login/logout in another tab)
    const onStorage = (e) => { if (e.key === "token") refreshFavorites(); };
    window.addEventListener("storage", onStorage);
    // Also listen for a custom "auth-changed" event fired after login/logout
    const onAuth = () => refreshFavorites();
    window.addEventListener("auth-changed", onAuth);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("auth-changed", onAuth);
    };
  }, []);
  const toggleFavorite = async (foodId) => {
    const h = authHeader();
    if (!h) return false;
    try {
      const res = await axios.post(`${API_URL}/api/favorites/toggle`, { foodId }, h);
      setFavorites(res.data.favorites || []);
      return true;
    } catch (err) {
      console.error("toggleFavorite failed:", err.response?.data || err.message);
      return false;
    }
  };

  const clearCart = () => {
    setCartItemsState({});
    saveCart({});
  };

  const addToCart = (itemId) => {
    setCartItems((prev) => {
      const next = { ...prev, [itemId]: (prev[itemId] || 0) + 1 };
      return next;
    });
  };

  const removeFromCart = (itemId) => {
    setCartItems((prev) => {
      const next = { ...prev, [itemId]: (prev[itemId] || 0) - 1 };
      if (next[itemId] <= 0) delete next[itemId];
      return next;
    });
  };

  const getTotalCartAmount = () => {
    let totalAmount = 0;
    for (const item in cartItems) {
      if (cartItems[item] > 0) {
        const itemInfo = food_list.find((product) => product._id === item);
        if (itemInfo) totalAmount += itemInfo.price * cartItems[item];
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
    search,
    setSearch,
    clearCart,
    ratings,
    refreshRatings,
    foodLoading,
  };

  return (
    <StoreContext.Provider value={contextValue}>
      {props.children}
    </StoreContext.Provider>
  );
};

export default StoreContextProvider;
