import { Router } from 'express';
import {
  getOAuthStatus,
  startOAuth,
  handleOAuthCallback,
} from '../controllers/oauthController.js';

const router = Router();

router.get('/status', getOAuthStatus);
router.get('/:platform/authorize', startOAuth);
router.get('/:platform/callback', handleOAuthCallback);

export default router;
