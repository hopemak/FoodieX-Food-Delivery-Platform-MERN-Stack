import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema({
  foodId: { type: String, required: true }, // Changed from ObjectId to String
  name: { type: String, required: true },
  quantity: { type: Number, required: true, min: 1 },
  price: { type: Number, required: true },
});

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    items: [orderItemSchema],
    totalAmount: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "confirmed", "preparing", "out for delivery", "delivered", "cancelled"],
      default: "pending",
    },
    paymentId: {
      type: String,
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed"],
      default: "pending",
    },
    address: {
      street: String,
      city: String,
      postalCode: String,
      country: String,
    },
    phone: String,
    note: String,
    deliveryZone: String,
    deliveryFee: Number,
    promoCode: String,
    discount: Number,
    pointsUsed: Number,
  },
  { timestamps: true }
);

const Order = mongoose.model("Order", orderSchema);
export default Order;