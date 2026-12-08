import Table from "../models/table.js";
import Order from "../models/order.js";

// Public: list all active tables with status
export const getTables = async (req, res) => {
  try {
    const tables = await Table.find({ active: true })
      .sort({ number: 1 })
      .populate("currentOrderId", "status totalAmount items");
    res.json(tables);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
};

// Admin: list all tables (including inactive)
export const getAllTables = async (req, res) => {
  try {
    const tables = await Table.find({})
      .sort({ number: 1 })
      .populate("currentOrderId", "status totalAmount items createdAt");
    res.json(tables);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
};

// Admin: add a table
export const addTable = async (req, res) => {
  try {
    const { number, label, capacity } = req.body;
    if (!number) return res.status(400).json({ message: "Table number is required." });
    const table = await Table.create({
      number: String(number).trim(),
      label: String(label || "").trim(),
      capacity: Number(capacity) || 4,
    });
    res.status(201).json(table);
  } catch (e) {
    if (e.code === 11000) return res.status(400).json({ message: "That table number already exists." });
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
};

// Admin: update a table
export const updateTable = async (req, res) => {
  try {
    const table = await Table.findById(req.params.id);
    if (!table) return res.status(404).json({ message: "Table not found" });
    if (req.body.label    !== undefined) table.label    = req.body.label;
    if (req.body.capacity !== undefined) table.capacity = Number(req.body.capacity);
    if (req.body.active   !== undefined) table.active   = Boolean(req.body.active);
    await table.save();
    res.json(table);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
};

// Admin: delete a table
export const deleteTable = async (req, res) => {
  try {
    const table = await Table.findById(req.params.id);
    if (!table) return res.status(404).json({ message: "Table not found" });
    if (table.occupied) return res.status(400).json({ message: "Cannot delete an occupied table." });
    await table.deleteOne();
    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
};

// Admin/Waiter: toggle occupied
export const toggleOccupied = async (req, res) => {
  try {
    const table = await Table.findById(req.params.id);
    if (!table) return res.status(404).json({ message: "Table not found" });
    table.occupied = !table.occupied;
    if (!table.occupied) table.currentOrderId = null;
    await table.save();
    res.json(table);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
};
