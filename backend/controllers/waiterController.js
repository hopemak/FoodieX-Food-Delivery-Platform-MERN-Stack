import Order from "../models/order.js";
import Table from "../models/table.js";

// Waiter: get all dine-in orders that are active (not delivered/cancelled)
export const getTableOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      orderType: "dine-in",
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

// Waiter: mark order as served (delivered)
export const markServed = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });
    if (order.orderType !== "dine-in") {
      return res.status(400).json({ message: "Only dine-in orders can be marked served." });
    }
    order.status = "delivered";
    await order.save();

    // Free the table if it's occupied
    if (order.tableNumber) {
      await Table.findOneAndUpdate(
        { number: order.tableNumber },
        { occupied: false, currentOrderId: null }
      );
    }

    res.json(order);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
};

// Waiter: request bill for a table
export const requestBill = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });
    order.billRequested = true;
    await order.save();
    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
};
