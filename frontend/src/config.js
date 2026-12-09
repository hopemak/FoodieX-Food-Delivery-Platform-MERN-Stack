// Derive the current hostname so links work whether you browse
// via localhost (on the PC) or via the network IP (from a phone).
const HOST = typeof window !== "undefined" ? window.location.hostname : "localhost";

export const API_URL = import.meta.env.VITE_API_URL || `http://${HOST}:5000`;
export const ADMIN_URL = import.meta.env.VITE_ADMIN_URL || `http://${HOST}:5176`;

// Money settings. Change DELIVERY_FEE to your real delivery price (in Birr).
export const DELIVERY_FEE = 50;
export const formatBirr = (n) => `${Number(n || 0).toLocaleString("en-US")} Birr`;

// Delivery fee by distance (Birr). Keep the same ids and fees as DELIVERY_ZONES in backend/controllers/orderController.js
export const DELIVERY_ZONES = [
  { id: "z1", label: "Within 3 km", fee: 50 },
  { id: "z2", label: "3 - 6 km", fee: 80 },
  { id: "z3", label: "6 - 9 km", fee: 120 },
];

// Keep the same as MAX_ITEMS_PER_ORDER in backend/controllers/orderController.js
export const MAX_ITEMS_PER_ORDER = 8;
