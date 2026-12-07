import Settings from "../models/settings.js";

// Public: read settings (no secrets stored here)
export const getSettings = async (req, res) => {
  try {
    let s = await Settings.findOne();
    if (!s) s = await Settings.create({}); // first run: create defaults
    res.json(s);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
};

// Admin: update settings
export const updateSettings = async (req, res) => {
  try {
    const allowed = [
      "cafeName", "phone", "email", "address", "whatsapp", "telegram",
      "facebook", "instagram", "tiktok", "mapQuery", "openHours",
      "deliveryZones", "deliveryTime", "paymentMethod", "maxItemsPerOrder",
      "heroTitle", "heroText", "announcement",
    ];
    const update = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) update[key] = req.body[key];
    }
    let s = await Settings.findOne();
    if (!s) {
      s = await Settings.create(update);
    } else {
      Object.assign(s, update);
      s.updatedAt = new Date();
      await s.save();
    }
    res.json(s);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
};
