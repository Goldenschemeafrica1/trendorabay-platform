import express from 'express';
import auth from '../middleware/auth.js';
import { getDashboardOverview, getRecentActivity } from '../services/dashboardService.js';

const router = express.Router();

// Get dashboard overview: stats, counts, profile completion
router.get('/overview', auth, async (req, res, next) => {
  try {
    const overview = await getDashboardOverview(req.userId);
    res.json({ success: true, data: overview });
  } catch (error) {
    next(error);
  }
});

// Get recent activity feed
router.get('/activity', auth, async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const activity = await getRecentActivity(req.userId, limit);
    res.json({ success: true, data: activity });
  } catch (error) {
    next(error);
  }
});

export default router;
