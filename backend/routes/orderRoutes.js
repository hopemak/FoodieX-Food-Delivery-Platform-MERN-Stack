import express from "express";
import {
  createOrder,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
  getOrderById,
  cancelOrder,
} from "../controllers/orderController.js";
import { protect, admin } from "../middleware/authMiddleware.js";
const router = express.Router();
router.route("/").post(protect, createOrder);
router.route("/my-orders").get(protect, getMyOrders);
router.route("/admin").get(protect, admin, getAllOrders);
router.route("/:id").get(protect, getOrderById);
router.route("/:id/status").patch(protect, admin, updateOrderStatus);
router.route("/:id/cancel").patch(protect, cancelOrder);
export default router;
