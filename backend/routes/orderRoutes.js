import express from "express";
import {
  createOrder,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
  getOrderById,
  cancelOrder,
  orderStream,
  exportOrdersCSV,
} from "../controllers/orderController.js";
import { protect, admin } from "../middleware/authMiddleware.js";
const router = express.Router();
router.route("/").post(protect, createOrder);
router.route("/my-orders").get(protect, getMyOrders);
router.route("/admin").get(protect, admin, getAllOrders);
router.get("/stream", protect, orderStream);
router.route("/:id").get(protect, getOrderById);
router.route("/:id/status").patch(protect, admin, updateOrderStatus);
router.route("/:id/cancel").patch(protect, cancelOrder);
router.get("/export/csv", protect, admin, exportOrdersCSV);
export default router;
