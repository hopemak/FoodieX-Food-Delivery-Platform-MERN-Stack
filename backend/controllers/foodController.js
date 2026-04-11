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
        const foods = await foodModel.find({});
        res.json({ success: true, data: foods })
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error fetching food list" })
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