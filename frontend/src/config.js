// In production (Vercel), VITE_API_URL is set to the Render backend URL.
// In local dev, it falls back to localhost on the same machine the browser is on.
const HOST = typeof window !== "undefined" ? window.location.hostname : "localhost";

export const API_URL   = import.meta.env.VITE_API_URL   || `http://${HOST}:5000`;
export const ADMIN_URL = import.meta.env.VITE_ADMIN_URL || `http://${HOST}:5176`;

// Render free tier can take up to 50s to wake — set a generous timeout so requests don't abort
import axios from "axios";
axios.defaults.timeout = 70000;

export const DELIVERY_FEE = 50;
export const formatBirr = (n) => `${Number(n || 0).toLocaleString("en-US")} Birr`;

export const DELIVERY_ZONES = [
  { id: "z1", label: "Within 3 km", fee: 50 },
  { id: "z2", label: "3 - 6 km",    fee: 80 },
  { id: "z3", label: "6 - 9 km",    fee: 120 },
];

export const MAX_ITEMS_PER_ORDER = 8;
