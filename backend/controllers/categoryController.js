import mongoose from "mongoose";
import Category from "../models/category.js";
import Food from "../models/foodModel.js";

// Public: list active categories
export const listCategories = async (req, res) => {
  try {
    const cats = await Category.find({ active: true }).sort({ order: 1, name: 1 });
    res.json({ success: true, data: cats });
  } catch (e) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Admin: list all (including inactive)
export const listAllCategories = async (req, res) => {
  try {
    const cats = await Category.find({}).sort({ order: 1, name: 1 });
    res.json({ success: true, data: cats });
  } catch (e) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Admin: create
export const createCategory = async (req, res) => {
  try {
    const { name, order } = req.body;
    if (!name) return res.status(400).json({ success: false, message: "Name required" });
    const cat = await Category.create({ name, order: Number(order) || 0 });
    res.status(201).json({ success: true, data: cat });
  } catch (e) {
    if (e.code === 11000) return res.status(400).json({ success: false, message: "That category already exists" });
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Admin: update (rename / reorder / toggle active)
export const updateCategory = async (req, res) => {
  try {
    const cat = await Category.findById(req.params.id);
    if (!cat) return res.status(404).json({ success: false, message: "Not found" });
    if (req.body.name !== undefined) cat.name = req.body.name;
    if (req.body.order !== undefined) cat.order = Number(req.body.order);
    if (req.body.active !== undefined) cat.active = Boolean(req.body.active);
    await cat.save();
    res.json({ success: true, data: cat });
  } catch (e) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Admin: delete (only if no foods use it)
export const deleteCategory = async (req, res) => {
  try {
    const cat = await Category.findById(req.params.id);
    if (!cat) return res.status(404).json({ success: false, message: "Not found" });
    const inUse = await Food.countDocuments({ category: cat.name });
    if (inUse > 0) {
      return res.status(400).json({ success: false, message: `${inUse} foods use this category. Move them first.` });
    }
    await Category.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
