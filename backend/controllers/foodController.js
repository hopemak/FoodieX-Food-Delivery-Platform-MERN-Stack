import foodModel from "../models/foodModel.js";
import fs from 'fs';

// Function to add food item
export const addFood = async (req, res) => {
    
    // 1. Check if the file was actually uploaded by Multer
    if (!req.file) {
        return res.json({ success: false, message: "No image uploaded" });
    }

    // 2. Safely get the filename now that we know req.file exists
    let image_filename = `${req.file.filename}`;

    const food = new foodModel({
        name: req.body.name,
        description: req.body.description,
        price: Number(req.body.price), // Ensure price is a Number for the database
        category: req.body.category,
        image: image_filename
    })

    try {
        await food.save();
        res.json({ success: true, message: "Food Added" })
    } catch (error) {
        console.log("Database Save Error:", error);
        // If DB save fails, we should delete the uploaded image so we don't have "junk" files
        fs.unlink(`uploads/${image_filename}`, () => {});
        res.status(500).json({ success: false, message: "Database Error" })
    }
}

// Function to list all food
export const listFood = async (req, res) => {
    try {
        const isAdmin = req.query.admin === '1';
        const filter = isAdmin ? {} : { available: { $ne: false } };
        const foods = await foodModel.find(filter);
        res.json({ success: true, data: foods })
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error fetching food list", dbError: String(error?.message || error).slice(0, 300) })
    }
}

// Function to remove food
export const removeFood = async (req, res) => {
    try {
        const food = await foodModel.findById(req.body.id);
        if (!food) {
            return res.json({ success: false, message: "Food not found" });
        }
        
        // Remove the image file from the uploads folder
        fs.unlink(`uploads/${food.image}`, (err) => {
            if (err) console.log("File deletion error:", err);
        });

        await foodModel.findByIdAndDelete(req.body.id);
        res.json({ success: true, message: "Food Removed" })
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error removing food" })
    }
}

// Update a food item (name, description, price, category, optionally a new image)
export const updateFood = async (req, res) => {
  try {
    const food = await foodModel.findById(req.body.id);
    if (!food) return res.json({ success: false, message: "Food not found" });

    if (req.body.name)        food.name        = req.body.name;
    if (req.body.description) food.description = req.body.description;
    if (req.body.price)       food.price       = Number(req.body.price);
    if (req.body.category)    food.category    = req.body.category;
    if (req.body.nameAm !== undefined) food.nameAm = req.body.nameAm;
    if (req.body.nameOm !== undefined) food.nameOm = req.body.nameOm;
    if (req.body.descAm !== undefined) food.descAm = req.body.descAm;
    if (req.body.descOm !== undefined) food.descOm = req.body.descOm;

    if (req.file) {
      // delete old image
      fs.unlink(`uploads/${food.image}`, () => {});
      food.image = req.file.filename;
    }

    await food.save();
    res.json({ success: true, message: "Food Updated" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Error updating food" });
  }
};

// Toggle availability (admin only)
export const toggleAvailability = async (req, res) => {
    try {
        const food = await foodModel.findById(req.body.id);
        if (!food) return res.json({ success: false, message: "Food not found" });
        food.available = !food.available;
        await food.save();
        res.json({ success: true, available: food.available });
    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: "Error toggling availability" });
    }
};

// Toggle featured (admin only)
export const toggleFeatured = async (req, res) => {
  try {
    const food = await foodModel.findById(req.body.id);
    if (!food) return res.json({ success: false, message: "Food not found" });
    food.featured = !food.featured;
    await food.save();
    res.json({ success: true, featured: food.featured });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Error toggling featured" });
  }
};
// Admin: set stock quantity for a food item
export const setStock = async (req, res) => {
  try {
    const food = await foodModel.findById(req.body.id);
    if (!food) return res.json({ success: false, message: "Food not found" });
    const qty = (req.body.stock === null || req.body.stock === "") ? null : Number(req.body.stock);
    food.stock = qty;
    // Auto-mark unavailable when stock hits 0
    if (qty !== null && qty <= 0) food.available = false;
    if (qty !== null && qty > 0 && !food.available) food.available = true;
    await food.save();
    res.json({ success: true, stock: food.stock, available: food.available });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Error setting stock" });
  }
};
