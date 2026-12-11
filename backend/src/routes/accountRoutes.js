import { Router } from 'express';
import {
  getAccounts,
  updateAccount,
  syncAccount,
} from '../controllers/accountController.js';
import { optionalAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.use(optionalAuth);
router.get('/', getAccounts);
router.put('/:id', updateAccount);
router.post('/:id/sync', syncAccount);

export default router;
