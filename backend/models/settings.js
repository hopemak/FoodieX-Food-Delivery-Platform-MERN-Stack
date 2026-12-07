import mongoose from "mongoose";

// Single-document settings store (findOne / update, never create more than one)
const settingsSchema = new mongoose.Schema({
  cafeName:        { type: String, default: "Woliso Lewi Cafe" },
  phone:           { type: String, default: "" },
  email:           { type: String, default: "" },
  address:         { type: String, default: "" },
  whatsapp:        { type: String, default: "" },
  telegram:        { type: String, default: "" },
  facebook:        { type: String, default: "" },
  instagram:       { type: String, default: "" },
  tiktok:          { type: String, default: "" },
  mapQuery:        { type: String, default: "Woliso, Oromia, Ethiopia" },
  // open hours: array of { days: [0-6], open: "HH:MM", close: "HH:MM" } — 0 = Sunday
  openHours:       { type: Array, default: [] },
  // delivery zones: array of { id: "z1", label: "Within 3 km", fee: 50 }
  deliveryZones:   { type: Array, default: [] },
  deliveryTime:    { type: String, default: "30 - 60 minutes" },
  paymentMethod:   { type: String, default: "Cash on delivery" },
  maxItemsPerOrder:{ type: Number, default: 8 },
  heroTitle:       { type: String, default: "" },
  heroText:        { type: String, default: "" },
  announcement:    { type: String, default: "" },  // shows in the promo bar
  updatedAt:       { type: Date, default: Date.now },
}, { timestamps: true });

export default mongoose.models.Settings || mongoose.model("Settings", settingsSchema);
