import { Router } from 'express';
import { getDashboardStats } from '../controllers/dashboardController.js';
import { optionalAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', optionalAuth, getDashboardStats);
router.get('/stats', optionalAuth, getDashboardStats);

export default router;
