import { Router } from 'express';
import {
  getSettings,
  updateProfile,
  updatePreferences,
} from '../controllers/settingsController.js';
import { optionalAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.use(optionalAuth);
router.get('/', getSettings);
router.put('/profile', updateProfile);
router.put('/preferences', updatePreferences);

export default router;
