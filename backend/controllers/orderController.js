import mongoose from "mongoose";
import Order from "../models/order.js";
import Food from "../models/foodModel.js";
import User from "../models/user.js";
import Promo from "../models/promo.js";
import Settings from "../models/settings.js";
import { sendOrderStatusEmail } from "../services/emailService.js";

// SSE client registry: userId -> Set of response objects
const sseClients = new Map();

export const notifyUser = (userId, data) => {
  const clients = sseClients.get(String(userId));
  if (!clients) return;
  const payload = `data: ${JSON.stringify(data)}\n\n`;
  clients.forEach(res => { try { res.write(payload); } catch {} });
};

// Kitchen display clients — broadcast to all connected kitchen screens
const kitchenClients = new Set();

export const notifyKitchen = (data) => {
  if (kitchenClients.size === 0) return;
  const payload = `data: ${JSON.stringify(data)}\n\n`;
  kitchenClients.forEach(res => { try { res.write(payload); } catch {} });
};

// Fallback if no Settings document exists yet
const FALLBACK_ZONES = { z1: 50, z2: 80, z3: 120 };

// Read delivery zones from Settings (editable in admin panel), fallback to defaults
const getDeliveryZones = async () => {
  try {
    const s = await Settings.findOne();
    const zones = {};
    (s?.deliveryZones || []).forEach((z) => { zones[z.id] = Number(z.fee); });
    return Object.keys(zones).length > 0 ? zones : FALLBACK_ZONES;
  } catch {
    return FALLBACK_ZONES;
  }
};

// Read max items per order from Settings, fallback to 8
const getMaxItems = async () => {
  try {
    const s = await Settings.findOne();
    const n = Number(s?.maxItemsPerOrder);
    return Number.isInteger(n) && n >= 1 ? n : 8;
  } catch {
    return 8;
  }
};

// Loyalty tiers from reward points
export const getTier = (points) => {
  if (points >= 150) return { name: "Gold", discountPercent: 10, min: 150, next: null };
  if (points >= 50) return { name: "Silver", discountPercent: 5, min: 50, next: 150 };
  return { name: "Bronze", discountPercent: 0, min: 0, next: 50 };
};

// Rules: reward points (fixed for now)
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

    const orderType = ["delivery", "takeaway", "dine-in"].includes(req.body.orderType)
      ? req.body.orderType
      : "delivery";
    const tableNumber = orderType === "dine-in"
      ? String(req.body.tableNumber || "").slice(0, 10) || null
      : null;

    const cleanPhone = String(phone || "").replace(/[^0-9+]/g, "").slice(0, 15);
    // Phone required for delivery and takeaway, optional for dine-in
    if (!preview && orderType !== "dine-in" && cleanPhone.length < 9) {
      return res.status(400).json({ message: "Please enter a valid phone number." });
    }
    const DELIVERY_ZONES = await getDeliveryZones();
    const MAX_ITEMS_PER_ORDER = await getMaxItems();
    const zoneKeys = Object.keys(DELIVERY_ZONES);
    const zoneId = DELIVERY_ZONES[zone] !== undefined ? zone : zoneKeys[0];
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

    // Promo code — validated against DB
    let discount = 0;
    let appliedPromo = "";
    const code = String(promoCode || "").trim().toUpperCase();
    if (code) {
      const p = await Promo.findOne({ code, active: true });
      if (!p || (p.expires && new Date(p.expires + "T23:59:59") < new Date())) {
        return res.status(400).json({ message: "Invalid or expired promo code." });
      }
      if (subtotal < (p.minOrder || 0)) {
        return res.status(400).json({ message: `This code needs a minimum order of ${p.minOrder} Birr.` });
      }
      const notCancelled = { $ne: "cancelled" };
      if (p.maxUses > 0 && (await Order.countDocuments({ promoCode: code, status: notCancelled })) >= p.maxUses) {
        return res.status(400).json({ message: "This promo code has reached its usage limit." });
      }
      if (p.oncePerUser && (await Order.exists({ user: req.user._id, promoCode: code, status: notCancelled }))) {
        return res.status(400).json({ message: "You have already used this promo code." });
      }
      discount = p.percent ? Math.round((subtotal * p.percent) / 100) : Math.min(p.fixed || 0, subtotal);
      appliedPromo = code;
    }

    // Loyalty tier discount (applied after promo code discount)
    const pointsForTier = await getPoints(req.user._id);
    const tier = getTier(pointsForTier);
    let tierDiscount = 0;
    if (tier.discountPercent > 0) {
      const afterPromo = Math.max(0, subtotal - discount);
      tierDiscount = Math.round((afterPromo * tier.discountPercent) / 100);
    }

    // Reward points: 100 points = free delivery
    const points = await getPoints(req.user._id);
    const useFree = Boolean(useReward) && points >= POINTS_FOR_FREE_DELIVERY;
    const finalFee = useFree ? 0 : deliveryFee;
    const pointsUsed = useFree ? POINTS_FOR_FREE_DELIVERY : 0;
    const totalAmount = Math.max(0, subtotal - discount - tierDiscount) + finalFee;

    if (preview) {
      return res.json({
        subtotal, discount, deliveryFee: finalFee, total: totalAmount, points,
        tier: { name: tier.name, discountPercent: tier.discountPercent, discount: tierDiscount },
      });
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
      orderType,
      tableNumber,
      promoCode: appliedPromo,
      discount,
      pointsUsed,
      tierName: tier.name,
      tierDiscount,
      address,
      paymentStatus: "pending",
      status: "pending",
    });

    // Push new order to kitchen display
    notifyKitchen({
      type: "new",
      order: {
        _id: String(order._id),
        status: order.status,
        orderType: order.orderType || "delivery",
        tableNumber: order.tableNumber || null,
        items: order.items,
        createdAt: order.createdAt,
        note: order.note || "",
      },
    });

    // Deduct stock for each ordered item (safe single-key queries)
    for (const item of orderItems) {
      await Food.updateOne(
        { _id: item.foodId, stock: { $gt: 0 } },
        { $inc: { stock: -item.quantity } }
      );
      // Auto-hide if stock is now 0 or below
      await Food.updateOne(
        { _id: item.foodId, stock: { $lte: 0 }, available: true },
        { $set: { available: false } }
      );
    }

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

    // Send email notification to customer (non-blocking)
    try {
      const populated = await Order.findById(order._id).populate("user", "name email");
      if (populated?.user?.email) {
        sendOrderStatusEmail({
          to: populated.user.email,
          customerName: populated.user.name,
          orderId: String(order._id),
          status,
          totalAmount: order.totalAmount,
          items: order.items,
        });
      }
    } catch (emailErr) {
      console.error("Email notification error:", emailErr.message);
    }

    // Push real-time update to the customer (include ETA if set)
    notifyUser(updatedOrder.user, {
      orderId: String(updatedOrder._id),
      status: updatedOrder.status,
      eta: updatedOrder.etaSetAt
        ? { minutes: updatedOrder.etaMinutes, setAt: updatedOrder.etaSetAt }
        : null,
    });

    // Also push to kitchen display
    notifyKitchen({
      type: "update",
      order: {
        _id: String(updatedOrder._id),
        status: updatedOrder.status,
        orderType: updatedOrder.orderType || "delivery",
        tableNumber: updatedOrder.tableNumber || null,
        items: updatedOrder.items,
        createdAt: updatedOrder.createdAt,
        note: updatedOrder.note || "",
      },
    });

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

export const exportOrdersCSV = async (req, res) => {
  try {
    const { from, to, status } = req.query;

    const filter = {};
    if (status && status !== "all") filter.status = status;
    if (from || to) {
      filter.createdAt = {};
      if (from) filter.createdAt.$gte = new Date(from);
      if (to) {
        const toDate = new Date(to);
        toDate.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = toDate;
      }
    }

    const orders = await Order.find(filter)
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .lean();

    // Build CSV
    const esc = (v) => {
      const s = String(v ?? "").replace(/"/g, '""');
      return s.includes(",") || s.includes('"') || s.includes("\n") ? `"${s}"` : s;
    };

    const headers = [
      "Order ID", "Date", "Customer Name", "Customer Email",
      "Items", "Subtotal (Birr)", "Delivery Fee (Birr)", "Discount (Birr)",
      "Total (Birr)", "Status", "Payment", "Phone", "Address", "Promo Code", "Zone"
    ];

    const rows = orders.map(o => {
      const itemsStr = (o.items || []).map(it => `${it.name} x${it.quantity}`).join(" | ");
      const addr = o.address
        ? [o.address.street, o.address.city, o.address.postalCode, o.address.country].filter(Boolean).join(", ")
        : "";
      const subtotal = o.totalAmount - (o.deliveryFee || 0) + (o.discount || 0);
      return [
        o._id.toString().slice(-8).toUpperCase(),
        new Date(o.createdAt).toISOString().slice(0, 16).replace("T", " "),
        o.user?.name || "Unknown",
        o.user?.email || "",
        itemsStr,
        subtotal,
        o.deliveryFee || 0,
        o.discount || 0,
        o.totalAmount,
        o.status,
        o.paymentId === "cash-on-delivery" ? "Cash on Delivery" : (o.paymentId || ""),
        o.phone || "",
        addr,
        o.promoCode || "",
        o.deliveryZone || "",
      ].map(esc).join(",");
    });

    const csv = [headers.map(esc).join(","), ...rows].join("\r\n");
    const filename = `orders_${new Date().toISOString().slice(0, 10)}.csv`;

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.send("\uFEFF" + csv); // UTF-8 BOM for Excel compatibility
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Export failed" });
  }
};

export const orderStream = (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders();

  const userId = String(req.user._id);
  if (!sseClients.has(userId)) sseClients.set(userId, new Set());
  sseClients.get(userId).add(res);

  // Send a heartbeat every 25s to keep the connection alive
  const hb = setInterval(() => { try { res.write(": heartbeat\n\n"); } catch {} }, 25000);

  req.on("close", () => {
    clearInterval(hb);
    const set = sseClients.get(userId);
    if (set) { set.delete(res); if (set.size === 0) sseClients.delete(userId); }
  });
};

// Logged in: my loyalty tier + progress
export const getMyTier = async (req, res) => {
  try {
    const points = await getPoints(req.user._id);
    const tier = getTier(points);
    res.json({
      points,
      tier: tier.name,
      discountPercent: tier.discountPercent,
      nextTierAt: tier.next,
      pointsToNext: tier.next ? Math.max(0, tier.next - points) : 0,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// Logged in: my order history stats
export const getMyStats = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id, status: { $ne: "cancelled" } });
    const totalOrders = orders.length;
    const totalSpent = orders.reduce((s, o) => s + (o.totalAmount || 0), 0);

    // favourite dish by quantity
    const dishMap = {};
    orders.forEach(o => (o.items || []).forEach(it => {
      const d = dishMap[it.name] || (dishMap[it.name] = { name: it.name, qty: 0, money: 0 });
      d.qty += it.quantity;
      d.money += it.price * it.quantity;
    }));
    const favourite = Object.values(dishMap).sort((a, b) => b.qty - a.qty)[0] || null;

    // favourite category: need food lookup
    const dishNames = Object.values(dishMap).map(d => d.name);
    const foods = await Food.find({ name: { $in: dishNames } }).select("name category");
    const catMap = {};
    orders.forEach(o => (o.items || []).forEach(it => {
      const f = foods.find(x => x.name === it.name);
      if (f) catMap[f.category] = (catMap[f.category] || 0) + it.quantity;
    }));
    const topCategory = Object.entries(catMap).sort((a, b) => b[1] - a[1])[0]?.[0] || null;

    // member since
    const me = await User.findById(req.user._id).select("createdAt");

    res.json({
      totalOrders,
      totalSpent,
      avgOrderValue: totalOrders > 0 ? Math.round(totalSpent / totalOrders) : 0,
      favouriteDish: favourite ? favourite.name : null,
      favouriteDishCount: favourite ? favourite.qty : 0,
      topCategory,
      memberSince: me?.createdAt || null,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// Admin: set an ETA for an order — pushed to the customer over SSE instantly
export const setOrderETA = async (req, res) => {
  try {
    const { etaMinutes } = req.body;
    const minutes = Math.round(Number(etaMinutes));
    if (!(minutes >= 1 && minutes <= 240)) {
      return res.status(400).json({ message: "ETA must be between 1 and 240 minutes." });
    }
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });
    if (["delivered", "cancelled"].includes(order.status)) {
      return res.status(400).json({ message: "This order is already finished." });
    }

    order.etaMinutes = minutes;
    order.etaSetAt = new Date();
    await order.save();

    // Push to customer over SSE
    notifyUser(order.user, {
      orderId: String(order._id),
      eta: { minutes, setAt: order.etaSetAt },
    });

    res.json(order);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const kitchenStream = (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders();

  kitchenClients.add(res);

  // Send current active orders immediately on connect
  Order.find({
    status: { $in: ["pending", "confirmed", "preparing"] }
  })
    .sort({ createdAt: 1 })
    .lean()
    .then(orders => {
      const payload = orders.map(o => ({
        _id: o._id,
        status: o.status,
        orderType: o.orderType || "delivery",
        tableNumber: o.tableNumber || null,
        items: o.items,
        createdAt: o.createdAt,
        note: o.note || "",
      }));
      res.write(`data: ${JSON.stringify({ type: "init", orders: payload })}\n\n`);
    })
    .catch(() => {});

  const hb = setInterval(() => { try { res.write(": heartbeat\n\n"); } catch {} }, 25000);

  req.on("close", () => {
    clearInterval(hb);
    kitchenClients.delete(res);
  });
};