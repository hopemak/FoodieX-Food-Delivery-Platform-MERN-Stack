import mongoose from "mongoose";

const addressSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  label: { type: String, default: "Home", maxlength: 30 },     // "Home", "Work", etc
  street: { type: String, required: true, maxlength: 120 },
  city: { type: String, required: true, maxlength: 60 },
  postalCode: { type: String, default: "", maxlength: 20 },
  country: { type: String, default: "Ethiopia", maxlength: 60 },
  phone: { type: String, default: "", maxlength: 15 },
  isDefault: { type: Boolean, default: false },
}, { timestamps: true });

export default mongoose.models.Address || mongoose.model("Address", addressSchema);
