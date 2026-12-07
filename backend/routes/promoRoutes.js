import express from "express";
import { getPromos, createPromo, togglePromo, deletePromo } from "../controllers/promoController.js";
import { protect, admin } from "../middleware/authMiddleware.js";

const router = express.Router();
router.get("/",             protect, admin, getPromos);
router.post("/",            protect, admin, createPromo);
router.patch("/:id/toggle", protect, admin, togglePromo);
router.delete("/:id",       protect, admin, deletePromo);
export default router;
