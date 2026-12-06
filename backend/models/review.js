import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    food: { type: String, required: true, index: true }, // food _id as text, same as orders
    foodName: String,
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    userName: String,
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, maxlength: 500 },
  },
  { timestamps: true }
);
reviewSchema.index({ food: 1, user: 1 }, { unique: true });

export default mongoose.models.Review || mongoose.model("Review", reviewSchema);
