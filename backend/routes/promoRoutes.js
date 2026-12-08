import express from "express";
import { getPromos, createPromo, togglePromo, deletePromo, getPublicPromos } from "../controllers/promoController.js";
import { protect, admin } from "../middleware/authMiddleware.js";

const router = express.Router();
router.get("/public", getPublicPromos);  // public: active promos (codes only, no usage data)
router.get("/",             protect, admin, getPromos);
router.post("/",            protect, admin, createPromo);
router.patch("/:id/toggle", protect, admin, togglePromo);
router.delete("/:id",       protect, admin, deletePromo);
export default router;
