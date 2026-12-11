import { Router } from 'express';
import {
  createPost,
  getPosts,
  getDeletedPosts,
  getPostById,
  updatePost,
  deletePost,
  restorePost,
  permanentDeletePost,
  publishPostNow,
} from '../controllers/postController.js';
import { optionalAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.use(optionalAuth);
router.get('/deleted', getDeletedPosts);
router.route('/').get(getPosts).post(createPost);
router.route('/:id').get(getPostById).put(updatePost).delete(deletePost);
router.post('/:id/restore', restorePost);
router.delete('/:id/permanent', permanentDeletePost);
router.post('/:id/publish', publishPostNow);

export default router;
