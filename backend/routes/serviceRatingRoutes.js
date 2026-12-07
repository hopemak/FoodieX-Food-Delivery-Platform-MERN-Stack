import express from "express";
import {
  getServiceStats, getRecentServiceRatings, canRateOrder,
  createServiceRating, getAllServiceRatings, deleteServiceRating,
} from "../controllers/serviceRatingController.js";
import { protect, admin } from "../middleware/authMiddleware.js";

const router = express.Router();
router.get("/stats", getServiceStats);
router.get("/recent", getRecentServiceRatings);
router.get("/can/:orderId", protect, canRateOrder);
router.post("/", protect, createServiceRating);
router.get("/admin/all", protect, admin, getAllServiceRatings);
router.delete("/:id", protect, admin, deleteServiceRating);

export default router;
