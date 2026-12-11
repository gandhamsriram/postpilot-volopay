import { Router } from 'express';
import {
  getPublishingHistory,
  retryPublishing,
} from '../controllers/publishingHistoryController.js';
import { optionalAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.use(optionalAuth);
router.get('/', getPublishingHistory);
router.post('/:postId/retry', retryPublishing);

export default router;
