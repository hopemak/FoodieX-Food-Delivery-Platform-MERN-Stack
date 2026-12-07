import express from "express";
import { getRatings, getFoodReviews, canReview, createReview, getAllReviews, deleteReview, getRecentReviews } from "../controllers/reviewController.js";
import { protect, admin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/ratings", getRatings);
router.get("/recent", getRecentReviews);
router.get("/admin/all", protect, admin, getAllReviews);
router.get("/food/:foodId", getFoodReviews);
router.get("/can/:foodId", protect, canReview);
router.post("/", protect, createReview);
router.delete("/:id", protect, admin, deleteReview);

export default router;
