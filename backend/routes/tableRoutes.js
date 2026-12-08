import express from "express";
import { getTables, getAllTables, addTable, updateTable, deleteTable, toggleOccupied } from "../controllers/tableController.js";
import { protect, admin, waiter } from "../middleware/authMiddleware.js";

const router = express.Router();
router.get("/",          getTables);                           // public
router.get("/all",       protect, admin, getAllTables);
router.post("/",         protect, admin, addTable);
router.put("/:id",       protect, admin, updateTable);
router.delete("/:id",    protect, admin, deleteTable);
router.patch("/:id/toggle", protect, waiter, toggleOccupied);

export default router;
