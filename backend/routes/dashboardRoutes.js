import express from 'express'
import { getDashboardStats, getPublicStats } from '../controllers/dashboardController.js'
import { protect, admin } from '../middleware/authMiddleware.js'
const router = express.Router()
router.get('/public', getPublicStats)
router.get('/stats', protect, admin, getDashboardStats)
export default router
