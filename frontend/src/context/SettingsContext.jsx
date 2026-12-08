import React, { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";
import { API_URL, DELIVERY_ZONES as STATIC_ZONES } from "../config";

const SettingsContext = createContext(null);

// Static fallbacks used until the API responds
const FALLBACK = {
  cafeName: "Woliso Lewi Cafe",
  phone: "",
  email: "",
  address: "",
  whatsapp: "",
  telegram: "",
  facebook: "",
  instagram: "",
  tiktok: "",
  mapQuery: "Woliso, Oromia, Ethiopia",
  openHours: [],
  deliveryZones: STATIC_ZONES,
  deliveryTime: "30 - 60 minutes",
  paymentMethod: "Cash on delivery",
  maxItemsPerOrder: 8,
  heroTitle: "",
  heroText: "",
  announcement: "",
};

export const useSettings = () => useContext(SettingsContext);

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(FALLBACK);

  useEffect(() => {
    axios.get(`${API_URL}/api/settings`)
      .then((res) => {
        const s = res.data || {};
        // Normalize delivery zones: use DB value if present and valid
        let zones = STATIC_ZONES;
        if (Array.isArray(s.deliveryZones) && s.deliveryZones.length > 0) {
          zones = s.deliveryZones
            .filter((z) => z && z.id && z.label)
            .map((z) => ({ id: String(z.id), label: String(z.label), fee: Number(z.fee) || 0 }));
        }
        const maxItems = Number.isInteger(Number(s.maxItemsPerOrder)) && Number(s.maxItemsPerOrder) >= 1
          ? Number(s.maxItemsPerOrder)
          : 8;
        setSettings({ ...FALLBACK, ...s, deliveryZones: zones, maxItemsPerOrder: maxItems });
      })
      .catch(() => {}); // keep fallbacks
  }, []);

  return (
    <SettingsContext.Provider value={settings}>
      {children}
    </SettingsContext.Provider>
  );
};
