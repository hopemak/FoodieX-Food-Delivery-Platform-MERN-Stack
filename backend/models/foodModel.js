import mongoose from "mongoose";

const foodSchema = new mongoose.Schema({
    name: {type: String, required: true},
    description: {type: String, required: true},
    price: {type: Number, required: true},
    image: {type: String, required: true},
    category: {type: String, required: true},
    available: {type: Boolean, default: true},
    featured:  {type: Boolean, default: false},
    stock:     {type: Number, default: null},   // null = unlimited; 0 = out of stock
    nameAm:    {type: String, default: ""},     // Amharic name
    nameOm:    {type: String, default: ""},     // Afaan Oromoo name
    descAm:    {type: String, default: ""},     // Amharic description
    descOm:    {type: String, default: ""}      // Afaan Oromoo description
})

// This line checks if the model exists, otherwise it creates it
const foodModel = mongoose.models.food || mongoose.model("food", foodSchema);

export default foodModel;