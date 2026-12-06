import mongoose from "mongoose";
import Order from "../models/order.js";
import Food from "../models/foodModel.js";
import { PROMOS } from "../config/promos.js";

// Keep this the same as DELIVERY_FEE in frontend/src/config.js (or set DELIVERY_FEE in backend/.env)
// Delivery fee by distance (Birr). Keep the same ids and fees as DELIVERY_ZONES in frontend/src/config.js
const DELIVERY_ZONES = { z1: 50, z2: 80, z3: 120 };

// Rules (change here): max items per order and reward points
const MAX_ITEMS_PER_ORDER = 8;
const POINTS_PER_ORDER = 10;
const POINTS_FOR_FREE_DELIVERY = 100;

// Points are worked out from the customer's orders: 10 per delivered order, minus points already spent
const getPoints = async (userId) => {
  const orders = await Order.find({ user: userId }, "status pointsUsed");
  const earned = orders.filter((o) => o.status === "delivered").length * POINTS_PER_ORDER;
  const spent = orders.filter((o) => o.status !== "cancelled").reduce((s, o) => s + (o.pointsUsed || 0), 0);
  return Math.max(0, earned - spent);
};

export const createOrder = async (req, res) => {
  try {
    const { items, address, phone, note, zone, promoCode, useReward, preview } = req.body;

    if (preview && (!items || items.length === 0)) {
      return res.json({ points: await getPoints(req.user._id) });
    }
    if (!items || items.length === 0) {
      return res.status(400).json({ message: "No order items" });
    }

    const cleanPhone = String(phone || "").replace(/[^0-9+]/g, "").slice(0, 15);
    if (!preview && cleanPhone.length < 9) {
      return res.status(400).json({ message: "Please enter a valid phone number." });
    }
    const zoneId = DELIVERY_ZONES[zone] !== undefined ? zone : "z1";
    const deliveryFee = DELIVERY_ZONES[zoneId];

    // Prices and total are calculated here from the database, never trusted from the browser
    const ids = items.map((i) => String(i.foodId));
    if (!ids.every((id) => mongoose.isValidObjectId(id))) {
      return res.status(400).json({ message: "Some items are no longer on the menu. Please refresh and try again." });
    }
    const foods = await Food.find({ _id: { $in: ids } });
    const byId = new Map(foods.map((f) => [String(f._id), f]));

    const orderItems = [];
    let subtotal = 0;
    for (const i of items) {
      const food = byId.get(String(i.foodId));
      const qty = Math.floor(Number(i.quantity));
      if (!food || !(qty >= 1) || qty > 100) {
        return res.status(400).json({ message: "Invalid item or quantity in your order." });
      }
      orderItems.push({ foodId: String(food._id), name: food.name, quantity: qty, price: food.price });
      subtotal += food.price * qty;
    }
    const totalQty = orderItems.reduce((n, i) => n + i.quantity, 0);
    if (totalQty > MAX_ITEMS_PER_ORDER) {
      return res.status(400).json({ message: `You can order up to ${MAX_ITEMS_PER_ORDER} items at a time.` });
    }

    // Promo code
    let discount = 0;
    let appliedPromo = "";
    const code = String(promoCode || "").trim().toUpperCase();
    if (code) {
      const p = PROMOS[code];
      if (!p || (p.expires && new Date(p.expires + "T23:59:59") < new Date())) {
        return res.status(400).json({ message: "Invalid or expired promo code." });
      }
      if (subtotal < (p.minOrder || 0)) {
        return res.status(400).json({ message: `This code needs a minimum order of ${p.minOrder} Birr.` });
      }
      const notCancelled = { $ne: "cancelled" };
      if (p.maxUses && (await Order.countDocuments({ promoCode: code, status: notCancelled })) >= p.maxUses) {
        return res.status(400).json({ message: "This promo code has reached its usage limit." });
      }
      if (p.oncePerUser && (await Order.exists({ user: req.user._id, promoCode: code, status: notCancelled }))) {
        return res.status(400).json({ message: "You have already used this promo code." });
      }
      discount = p.percent ? Math.round((subtotal * p.percent) / 100) : Math.min(p.fixed || 0, subtotal);
      appliedPromo = code;
    }

    // Reward points: 100 points = free delivery
    const points = await getPoints(req.user._id);
    const useFree = Boolean(useReward) && points >= POINTS_FOR_FREE_DELIVERY;
    const finalFee = useFree ? 0 : deliveryFee;
    const pointsUsed = useFree ? POINTS_FOR_FREE_DELIVERY : 0;
    const totalAmount = Math.max(0, subtotal - discount) + finalFee;

    if (preview) {
      return res.json({ subtotal, discount, deliveryFee: finalFee, total: totalAmount, points });
    }

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      totalAmount,
      paymentId: "cash-on-delivery",
      phone: cleanPhone,
      note: String(note || "").slice(0, 300),
      deliveryZone: zoneId,
      deliveryFee: finalFee,
      promoCode: appliedPromo,
      discount,
      pointsUsed,
      address,
      paymentStatus: "pending",
      status: "pending",
    });

    res.status(201).json(order);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find({}).populate("user", "name email").sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    order.status = status;
    const updatedOrder = await order.save();
    res.json(updatedOrder);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate("user", "name email");

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (order.user._id.toString() !== req.user._id.toString() && !req.user.isAdmin) {
      return res.status(401).json({ message: "Not authorized" });
    }

    res.json(order);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// Customer cancels their own order — only allowed while still pending
export const cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });
    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: "Not authorized" });
    }
    if (order.status !== "pending") {
      return res.status(400).json({ message: "Only pending orders can be cancelled." });
    }
    order.status = "cancelled";
    await order.save();
    res.json({ message: "Order cancelled successfully." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};