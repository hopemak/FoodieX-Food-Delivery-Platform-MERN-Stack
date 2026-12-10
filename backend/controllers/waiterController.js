import Order from "../models/order.js";
import Table from "../models/table.js";
import { notifyKitchen } from "../services/kitchenBroadcast.js";

// Waiter: get all dine-in orders that are active (not delivered/cancelled)
export const getTableOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      orderType: { $in: ["dine-in", "takeaway"] },
      status: { $in: ["pending", "confirmed", "preparing", "out for delivery"] },
    })
      .populate("user", "name")
      .sort({ createdAt: 1 });
    res.json(orders);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
};

// Waiter: confirm a pending dine-in order
export const confirmOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });
    if (order.status !== "pending") {
      return res.status(400).json({ message: "Only pending orders can be confirmed." });
    }
    order.status = "confirmed";
    await order.save();

    // Push to kitchen display and customer SSE
    notifyKitchen({ type: "update", order: { _id: String(order._id), status: "confirmed", orderType: order.orderType, tableNumber: order.tableNumber, items: order.items, createdAt: order.createdAt, note: order.note || "" } });

    res.json(order);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
};

// Waiter: mark order as served (delivered)
export const markServed = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });
    if (!["dine-in", "takeaway"].includes(order.orderType)) {
      return res.status(400).json({ message: "Only dine-in and takeaway orders can be marked served." });
    }
    order.status = "delivered";
    await order.save();

    // Free the table
    if (order.tableNumber) {
      await Table.findOneAndUpdate(
        { number: order.tableNumber },
        { occupied: false, currentOrderId: null }
      );
    }

    // Remove from kitchen display
    notifyKitchen({ type: "update", order: { _id: String(order._id), status: "delivered", orderType: order.orderType, tableNumber: order.tableNumber, items: order.items, createdAt: order.createdAt, note: "" } });

    res.json(order);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
};

// Waiter/Customer: request bill for a table — pushes to kitchen display instantly
export const requestBill = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });
    order.billRequested = true;
    await order.save();

    // Push bill request to kitchen/waiter display in real time
    notifyKitchen({
      type: "bill",
      orderId: String(order._id),
      tableNumber: order.tableNumber,
    });

    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
};
