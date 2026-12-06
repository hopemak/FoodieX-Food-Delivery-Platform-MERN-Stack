import mongoose from "mongoose";
import Favorite from "../models/favorite.js";

const idsFor = async (userId) => (await Favorite.find({ user: userId })).map((f) => String(f.food));

export const getFavorites = async (req, res) => {
  try {
    res.json(await idsFor(req.user._id));
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
};

// Add the food if it is not a favorite yet, remove it if it is
export const toggleFavorite = async (req, res) => {
  try {
    const foodId = String(req.body.foodId || "");
    if (!mongoose.isValidObjectId(foodId)) {
      return res.status(400).json({ message: "Invalid food." });
    }
    const existing = await Favorite.findOne({ user: req.user._id, food: foodId });
    if (existing) await existing.deleteOne();
    else await Favorite.create({ user: req.user._id, food: foodId });
    res.json({ favorites: await idsFor(req.user._id) });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
};
