import mongoose from "mongoose";
import Order from '../models/order.js'
import Food from '../models/foodModel.js'
import User from '../models/user.js'

export const getDashboardStats = async (req, res) => {
  try {
    const now = new Date()
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

    const [
      totalOrders,
      todayOrders,
      pendingOrders,
      deliveredOrders,
      totalUsers,
      totalFoods,
      revenueResult,
      todayRevenueResult,
      monthRevenueResult,
      recentOrders,
      topFoodsResult,
    ] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ createdAt: { $gte: startOfToday } }),
      Order.countDocuments({ status: 'pending' }),
      Order.countDocuments({ status: 'delivered' }),
      User.countDocuments({ isAdmin: false }),
      Food.countDocuments(),
      Order.aggregate([
        { $match: { status: { $ne: 'cancelled' } } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ]),
      Order.aggregate([
        { $match: { createdAt: { $gte: startOfToday }, status: { $ne: 'cancelled' } } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ]),
      Order.aggregate([
        { $match: { createdAt: { $gte: startOfMonth }, status: { $ne: 'cancelled' } } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ]),
      Order.find().sort({ createdAt: -1 }).limit(5).populate('user', 'name email'),
      Order.aggregate([
        { $unwind: '$items' },
        { $group: { _id: '$items.name', count: { $sum: '$items.quantity' }, revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } } } },
        { $sort: { count: -1 } },
        { $limit: 5 }
      ])
    ])

    res.json({
      totalOrders,
      todayOrders,
      pendingOrders,
      deliveredOrders,
      totalUsers,
      totalFoods,
      totalRevenue: revenueResult[0]?.total || 0,
      todayRevenue: todayRevenueResult[0]?.total || 0,
      monthRevenue: monthRevenueResult[0]?.total || 0,
      recentOrders,
      topFoods: topFoodsResult,
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
}

// Public: real cafe stats for the landing page (no auth)
export const getPublicStats = async (req, res) => {
  try {
    const [ordersServed, customers, ratingsAgg, foodRatingsAgg] = await Promise.all([
      Order.countDocuments({ status: "delivered" }),
      User.countDocuments({ isAdmin: false }),
      Order.aggregate([
        { $match: { status: { $ne: "cancelled" } } },
        { $group: { _id: null, count: { $sum: 1 } } },
      ]),
      // average of food-review ratings (for a broader score)
      (async () => {
        const Review = mongoose.model("Review");
        return Review.aggregate([{ $group: { _id: null, avg: { $avg: "$rating" } } }]);
      })(),
    ]);
    // Service ratings average
    let serviceAvg = 0;
    try {
      const SR = mongoose.model("ServiceRating");
      const r = await SR.aggregate([{ $group: { _id: null, avg: { $avg: "$overall" } } }]);
      serviceAvg = r[0]?.avg || 0;
    } catch {}

    const foodAvg = foodRatingsAgg[0]?.avg || 0;
    const avg = serviceAvg > 0 ? (serviceAvg + foodAvg) / 2 : foodAvg;

    res.json({
      ordersServed: ratingsAgg[0]?.count || 0, // all non-cancelled orders ever placed
      customers,
      avgRating: avg > 0 ? Math.round(avg * 10) / 10 : 0,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
