import { PublishingHistory } from '../models/PublishingHistory.js';
import { executePublishForPost } from '../services/schedulerService.js';

export async function getPublishingHistory(req, res, next) {
  try {
    const filter = {};
    if (req.query.status && req.query.status !== 'all') {
      filter.status = req.query.status;
    }

    const records = await PublishingHistory.find(filter)
      .populate('postId', 'title status scheduledDate publishError')
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({
      success: true,
      data: records.map((r) => ({
        id: String(r._id),
        postId: r.postId?._id ? String(r.postId._id) : r.postId ? String(r.postId) : null,
        postTitle: r.postId?.title || null,
        postStatus: r.postId?.status?.toLowerCase() || null,
        action: r.action,
        message: r.message,
        platforms: r.platforms || [],
        status: r.status || 'success',
        errorMessage: r.errorMessage || '',
        attemptNumber: r.attemptNumber || 1,
        platformResponses: r.platformResponses || [],
        createdAt: r.createdAt,
      })),
    });
  } catch (err) {
    next(err);
  }
}

export async function retryPublishing(req, res, next) {
  try {
    const result = await executePublishForPost(req.params.postId, {
      isRetry: true,
    });

    if (!result.ok) {
      return res.status(422).json({
        success: false,
        message: result.error || 'Publishing retry failed',
        data: {
          postId: String(result.post._id),
          status: result.post.status.toLowerCase(),
          publishError: result.post.publishError,
          results: result.results,
        },
      });
    }

    res.json({
      success: true,
      message: `Published "${result.post.title}" successfully`,
      data: {
        postId: String(result.post._id),
        status: result.post.status.toLowerCase(),
        results: result.results,
      },
    });
  } catch (err) {
    next(err);
  }
}
