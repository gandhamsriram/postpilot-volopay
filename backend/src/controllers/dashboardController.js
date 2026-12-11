import { Post } from '../models/Post.js';
import { PublishingHistory } from '../models/PublishingHistory.js';

export async function getDashboardStats(_req, res, next) {
  try {
    const [
      totalPosts,
      publishedPosts,
      scheduledPosts,
      draftPosts,
      recentActivities,
      platformAgg,
    ] = await Promise.all([
      Post.countDocuments(),
      Post.countDocuments({ status: 'Published' }),
      Post.countDocuments({ status: 'Scheduled' }),
      Post.countDocuments({ status: 'Draft' }),
      PublishingHistory.find().sort({ createdAt: -1 }).limit(20),
      Post.aggregate([
        { $unwind: '$platform' },
        {
          $group: {
            _id: '$platform',
            total: { $sum: 1 },
            published: {
              $sum: { $cond: [{ $eq: ['$status', 'Published'] }, 1, 0] },
            },
            scheduled: {
              $sum: { $cond: [{ $eq: ['$status', 'Scheduled'] }, 1, 0] },
            },
            draft: {
              $sum: { $cond: [{ $eq: ['$status', 'Draft'] }, 1, 0] },
            },
          },
        },
        { $sort: { total: -1 } },
      ]),
    ]);

    const platformStats = platformAgg.map((item) => ({
      platform: item._id,
      total: item.total,
      published: item.published,
      scheduled: item.scheduled,
      draft: item.draft,
    }));

    res.json({
      success: true,
      data: {
        totalPosts,
        publishedPosts,
        scheduledPosts,
        draftPosts,
        platformStats,
        recentActivities: recentActivities.map((a) => ({
          id: String(a._id),
          type: a.action,
          message: a.message,
          platforms: a.platforms,
          timestamp: a.createdAt,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
}
