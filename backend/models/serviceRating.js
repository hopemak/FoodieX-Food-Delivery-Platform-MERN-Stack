import mongoose from "mongoose";

const serviceRatingSchema = new mongoose.Schema({
  order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true, unique: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  userName: String,
  deliverySpeed: { type: Number, min: 1, max: 5, required: true },
  packaging:    { type: Number, min: 1, max: 5, required: true },
  overall:      { type: Number, min: 1, max: 5, required: true },
  comment:      { type: String, maxlength: 500 },
}, { timestamps: true });

export default mongoose.models.ServiceRating || mongoose.model("ServiceRating", serviceRatingSchema);
