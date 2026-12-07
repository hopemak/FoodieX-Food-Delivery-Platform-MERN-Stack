import mongoose from "mongoose";
import Review from "../models/review.js";
import Order from "../models/order.js";

const fail = (res, e) => { console.error(e); res.status(500).json({ message: "Server error" }); };

// Public: { foodId: { avg, count } } for every reviewed food
export const getRatings = async (req, res) => {
  try {
    const rows = await Review.aggregate([{ $group: { _id: "$food", avg: { $avg: "$rating" }, count: { $sum: 1 } } }]);
    const out = {};
    rows.forEach((r) => { out[r._id] = { avg: r.avg, count: r.count }; });
    res.json(out);
  } catch (e) { fail(res, e); }
};

// Public: reviews of one food
export const getFoodReviews = async (req, res) => {
  try {
    const list = await Review.find({ food: String(req.params.foodId) }).sort({ createdAt: -1 }).limit(50);
    res.json(list.map((r) => ({ _id: r._id, userName: r.userName, rating: r.rating, comment: r.comment, createdAt: r.createdAt })));
  } catch (e) { fail(res, e); }
};

const deliveredOrderWith = (userId, foodId) =>
  Order.findOne({ user: userId, status: "delivered", "items.foodId": String(foodId) });

// Logged in: can this customer review this food, and what did they write before?
export const canReview = async (req, res) => {
  try {
    const order = await deliveredOrderWith(req.user._id, req.params.foodId);
    const mine = await Review.findOne({ food: String(req.params.foodId), user: req.user._id });
    res.json({ canReview: Boolean(order), mine: mine ? { rating: mine.rating, comment: mine.comment } : null });
  } catch (e) { fail(res, e); }
};

// Logged in: create or update my review (only after a delivered order with this food)
export const createReview = async (req, res) => {
  try {
    const { foodId, rating, comment } = req.body;
    const stars = Math.round(Number(rating));
    if (!mongoose.isValidObjectId(foodId) || !(stars >= 1 && stars <= 5)) {
      return res.status(400).json({ message: "Please choose a rating from 1 to 5." });
    }
    const order = await deliveredOrderWith(req.user._id, foodId);
    if (!order) {
      return res.status(403).json({ message: "You can review a food after it has been delivered to you." });
    }
    const foodName = order.items.find((i) => String(i.foodId) === String(foodId))?.name;
    const review = await Review.findOneAndUpdate(
      { food: String(foodId), user: req.user._id },
      { food: String(foodId), foodName, user: req.user._id, userName: req.user.name, rating: stars, comment: String(comment || "").slice(0, 500) },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    res.status(201).json(review);
  } catch (e) { fail(res, e); }
};

// Admin: all reviews, and delete one
export const getAllReviews = async (req, res) => {
  try {
    res.json(await Review.find({}).sort({ createdAt: -1 }).limit(300));
  } catch (e) { fail(res, e); }
};

export const deleteReview = async (req, res) => {
  try {
    await Review.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (e) { fail(res, e); }
};

// Public: get the most recent high-quality reviews for the homepage
export const getRecentReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ rating: { $gte: 4 } })
      .sort({ createdAt: -1 })
      .limit(10)
      .select("userName rating comment foodName createdAt");
    res.json(reviews);
  } catch (e) { fail(res, e); }
};
