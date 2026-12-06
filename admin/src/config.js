export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
export const SITE_URL = import.meta.env.VITE_SITE_URL || "http://localhost:5173";

export const formatBirr = (n) => `${Number(n || 0).toLocaleString("en-US")} Birr`;
