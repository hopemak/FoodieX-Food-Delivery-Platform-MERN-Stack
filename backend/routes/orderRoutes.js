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
  setOrderETA,
  getMyTier,
  getMyStats,
  kitchenStream,
} from "../controllers/orderController.js";
import { protect, admin } from "../middleware/authMiddleware.js";
const router = express.Router();
router.route("/").post(protect, createOrder);
router.route("/my-orders").get(protect, getMyOrders);
router.get("/tier", protect, getMyTier);
router.get("/my-stats", protect, getMyStats);
router.route("/admin").get(protect, admin, getAllOrders);
router.get("/stream", protect, orderStream);
router.get("/export/csv", protect, admin, exportOrdersCSV);
router.get("/kitchen/stream", kitchenStream);
router.route("/:id").get(protect, getOrderById);
router.route("/:id/status").patch(protect, admin, updateOrderStatus);
router.route("/:id/eta").patch(protect, admin, setOrderETA);
router.route("/:id/cancel").patch(protect, cancelOrder);
export default router;
