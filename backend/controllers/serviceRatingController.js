import mongoose from "mongoose";
import ServiceRating from "../models/serviceRating.js";
import Order from "../models/order.js";

const fail = (res, e) => { console.error(e); res.status(500).json({ message: "Server error" }); };

// Public: average service stats — { avgSpeed, avgPackaging, avgOverall, count }
export const getServiceStats = async (req, res) => {
  try {
    const rows = await ServiceRating.aggregate([{
      $group: {
        _id: null,
        avgSpeed: { $avg: "$deliverySpeed" },
        avgPackaging: { $avg: "$packaging" },
        avgOverall: { $avg: "$overall" },
        count: { $sum: 1 },
      },
    }]);
    const r = rows[0] || { avgSpeed: 0, avgPackaging: 0, avgOverall: 0, count: 0 };
    res.json({
      avgSpeed: Math.round((r.avgSpeed || 0) * 10) / 10,
      avgPackaging: Math.round((r.avgPackaging || 0) * 10) / 10,
      avgOverall: Math.round((r.avgOverall || 0) * 10) / 10,
      count: r.count || 0,
    });
  } catch (e) { fail(res, e); }
};

// Public: recent service reviews for display
export const getRecentServiceRatings = async (req, res) => {
  try {
    const list = await ServiceRating.find({})
      .sort({ createdAt: -1 })
      .limit(10)
      .select("userName deliverySpeed packaging overall comment createdAt");
    res.json(list);
  } catch (e) { fail(res, e); }
};

// Logged in: can this user rate this order (delivered + not already rated)?
export const canRateOrder = async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.orderId, user: req.user._id, status: "delivered" });
    const existing = await ServiceRating.findOne({ order: req.params.orderId });
    res.json({
      canRate: Boolean(order) && !existing,
      alreadyRated: Boolean(existing),
    });
  } catch (e) { fail(res, e); }
};

// Logged in: submit a rating for a delivered order
export const createServiceRating = async (req, res) => {
  try {
    const { orderId, deliverySpeed, packaging, overall, comment } = req.body;
    const speed = Math.round(Number(deliverySpeed));
    const pack = Math.round(Number(packaging));
    const over = Math.round(Number(overall));

    if (!(speed >= 1 && speed <= 5) || !(pack >= 1 && pack <= 5) || !(over >= 1 && over <= 5)) {
      return res.status(400).json({ message: "All ratings must be between 1 and 5." });
    }
    if (!mongoose.isValidObjectId(orderId)) {
      return res.status(400).json({ message: "Invalid order." });
    }

    const order = await Order.findOne({ _id: orderId, user: req.user._id, status: "delivered" });
    if (!order) {
      return res.status(403).json({ message: "You can rate only your delivered orders." });
    }

    const existing = await ServiceRating.findOne({ order: orderId });
    if (existing) {
      return res.status(400).json({ message: "You have already rated this order." });
    }

    const rating = await ServiceRating.create({
      order: orderId,
      user: req.user._id,
      userName: req.user.name,
      deliverySpeed: speed,
      packaging: pack,
      overall: over,
      comment: String(comment || "").slice(0, 500),
    });
    res.status(201).json(rating);
  } catch (e) { fail(res, e); }
};

// Admin: all service ratings
export const getAllServiceRatings = async (req, res) => {
  try {
    res.json(await ServiceRating.find({}).sort({ createdAt: -1 }).limit(300));
  } catch (e) { fail(res, e); }
};

// Admin: delete
export const deleteServiceRating = async (req, res) => {
  try {
    await ServiceRating.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (e) { fail(res, e); }
};
