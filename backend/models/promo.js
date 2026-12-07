import mongoose from "mongoose";

const promoSchema = new mongoose.Schema({
  code:        { type: String, required: true, unique: true, uppercase: true, trim: true },
  percent:     { type: Number, default: 0 },   // % off subtotal (0 = not percent)
  fixed:       { type: Number, default: 0 },   // flat Birr off (0 = not fixed)
  minOrder:    { type: Number, default: 0 },
  maxUses:     { type: Number, default: 0 },   // 0 = unlimited
  oncePerUser: { type: Boolean, default: false },
  expires:     { type: String, default: "" },  // "YYYY-MM-DD" or ""
  active:      { type: Boolean, default: true },
}, { timestamps: true });

export default mongoose.models.Promo || mongoose.model("Promo", promoSchema);
