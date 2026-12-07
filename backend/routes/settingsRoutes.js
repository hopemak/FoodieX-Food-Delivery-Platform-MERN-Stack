import express from "express";
import { getSettings, updateSettings } from "../controllers/settingsController.js";
import { protect, admin } from "../middleware/authMiddleware.js";

const router = express.Router();
router.get("/", getSettings);                  // public
router.put("/", protect, admin, updateSettings); // admin only

export default router;
