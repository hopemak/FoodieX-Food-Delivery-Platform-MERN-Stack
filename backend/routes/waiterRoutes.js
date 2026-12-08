import express from "express";
import { getTableOrders, confirmOrder, markServed, requestBill } from "../controllers/waiterController.js";
import { protect, waiter } from "../middleware/authMiddleware.js";

const router = express.Router();
router.get("/orders", protect, waiter, getTableOrders);
router.patch("/orders/:id/confirm", protect, waiter, confirmOrder);
router.patch("/orders/:id/served",  protect, waiter, markServed);
router.patch("/orders/:id/bill",    protect, waiter, requestBill);

export default router;
