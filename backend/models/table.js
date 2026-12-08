import mongoose from "mongoose";

const tableSchema = new mongoose.Schema({
  number:         { type: String, required: true, unique: true },
  label:          { type: String, default: "" },      // e.g. "Window seat"
  capacity:       { type: Number, default: 4 },
  occupied:       { type: Boolean, default: false },
  currentOrderId: { type: mongoose.Schema.Types.ObjectId, ref: "Order", default: null },
  active:         { type: Boolean, default: true },
}, { timestamps: true });

export default mongoose.models.Table || mongoose.model("Table", tableSchema);
