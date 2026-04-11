import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    cartData: { type: Object, default: {} } // Stores what items the user has in their cart
}, { minimize: false }) // Ensures empty cart objects are still saved in the DB

const userModel = mongoose.models.user || mongoose.model("user", userSchema);

export default userModel;