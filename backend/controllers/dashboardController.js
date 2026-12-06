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
