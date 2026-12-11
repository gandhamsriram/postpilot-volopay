import { Post } from '../models/Post.js';
import { ScheduledPost } from '../models/ScheduledPost.js';
import { PublishingHistory } from '../models/PublishingHistory.js';
import { executePublishForPost } from '../services/schedulerService.js';

const STATUS_MAP = {
  draft: 'Draft',
  scheduled: 'Scheduled',
  published: 'Published',
  failed: 'Failed',
};

function normalizeStatus(raw) {
  if (!raw) return 'Draft';
  return STATUS_MAP[String(raw).toLowerCase()] || raw;
}

function normalizePlatforms(body) {
  const raw = body.platform ?? body.platforms;
  if (Array.isArray(raw)) return raw;
  if (typeof raw === 'string' && raw.trim()) return [raw.trim()];
  return ['linkedin'];
}

function serializePost(doc) {
  const obj = doc.toObject ? doc.toObject() : doc;
  return {
    id: String(obj._id),
    _id: obj._id,
    title: obj.title,
    caption: obj.caption,
    content: obj.caption,
    hashtags: obj.hashtags || [],
    platform: obj.platform || [],
    platforms: obj.platform || [],
    imageUrl: obj.imageUrl || '',
    status: obj.status.toLowerCase(),
    rawStatus: obj.status,
    scheduledDate: obj.scheduledDate,
    scheduledAt: obj.scheduledDate,
    publishedAt: obj.publishedAt,
    publishError: obj.publishError || '',
    metrics: obj.metrics || { impressions: 0, engagement: 0, clicks: 0 },
    createdAt: obj.createdAt,
    updatedAt: obj.updatedAt,
  };
}

async function syncScheduleAndHistory(post, actionLabel) {
  if (post.status === 'Scheduled' && post.scheduledDate) {
    await ScheduledPost.findOneAndUpdate(
      { postId: post._id },
      {
        postId: post._id,
        platforms: post.platform,
        scheduledDate: post.scheduledDate,
        status: 'Pending',
        attempts: 0,
        lastError: '',
        nextRetryAt: null,
        lockId: null,
      },
      { upsert: true, new: true }
    );
  } else if (post.status === 'Published') {
    await ScheduledPost.findOneAndUpdate(
      { postId: post._id },
      { status: 'Published' }
    );
  } else {
    await ScheduledPost.deleteOne({ postId: post._id });
  }

  const action =
    post.status === 'Published'
      ? 'published'
      : post.status === 'Scheduled'
        ? 'scheduled'
        : actionLabel || 'draft';

  const verb =
    action === 'published'
      ? 'Published'
      : action === 'scheduled'
        ? 'Scheduled'
        : actionLabel === 'updated'
          ? 'Updated'
          : 'Saved draft';

  await PublishingHistory.create({
    postId: post._id,
    action,
    message: `${verb} "${post.title}"`,
    platforms: post.platform,
  });
}

export async function createPost(req, res, next) {
  try {
    const title = (req.body.title || '').trim();
    const caption = (req.body.caption ?? req.body.content ?? '').trim();
    if (!title || !caption) {
      return res.status(400).json({
        success: false,
        message: 'Both title and caption are required',
      });
    }

    const status = normalizeStatus(req.body.status);
    const platform = normalizePlatforms(req.body);
    const rawScheduled = req.body.scheduledDate ?? req.body.scheduledAt;
    const now = new Date();

    const post = await Post.create({
      title,
      caption,
      hashtags: req.body.hashtags || [],
      platform,
      imageUrl: req.body.imageUrl || '',
      status,
      scheduledDate:
        status === 'Scheduled'
          ? rawScheduled
            ? new Date(rawScheduled)
            : now
          : status === 'Published'
            ? now
            : null,
      publishedAt: status === 'Published' ? now : null,
      metrics:
        status === 'Published'
          ? { impressions: 120, engagement: 14, clicks: 5 }
          : { impressions: 0, engagement: 0, clicks: 0 },
      userId: req.user?._id || null,
    });

    await syncScheduleAndHistory(post, 'created');

    res.status(201).json({
      success: true,
      data: serializePost(post),
    });
  } catch (err) {
    next(err);
  }
}

export async function getPosts(req, res, next) {
  try {
    const filter = {};
    if (req.query.status && req.query.status !== 'all') {
      filter.status = normalizeStatus(req.query.status);
    }
    if (req.query.platform && req.query.platform !== 'all') {
      filter.platform = req.query.platform;
    }
    if (req.query.search) {
      const regex = new RegExp(req.query.search.trim(), 'i');
      filter.$or = [{ title: regex }, { caption: regex }, { hashtags: regex }];
    }

    const posts = await Post.find(filter).sort({ createdAt: -1 });
    res.json({
      success: true,
      count: posts.length,
      data: posts.map(serializePost),
    });
  } catch (err) {
    next(err);
  }
}

export async function getPostById(req, res, next) {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found',
      });
    }
    res.json({
      success: true,
      data: serializePost(post),
    });
  } catch (err) {
    next(err);
  }
}

export async function updatePost(req, res, next) {
  try {
    const existing = await Post.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Post not found',
      });
    }

    const nextStatus = req.body.status
      ? normalizeStatus(req.body.status)
      : existing.status;

    const nextCaption =
      req.body.caption !== undefined
        ? req.body.caption
        : req.body.content !== undefined
          ? req.body.content
          : existing.caption;

    const nextPlatforms =
      req.body.platform !== undefined || req.body.platforms !== undefined
        ? normalizePlatforms(req.body)
        : existing.platform;

    const rawScheduled =
      req.body.scheduledDate !== undefined
        ? req.body.scheduledDate
        : req.body.scheduledAt;

    const now = new Date();

    existing.title =
      req.body.title !== undefined ? String(req.body.title).trim() : existing.title;
    existing.caption = String(nextCaption).trim();
    if (req.body.hashtags !== undefined) existing.hashtags = req.body.hashtags;
    existing.platform = nextPlatforms;
    if (req.body.imageUrl !== undefined) existing.imageUrl = req.body.imageUrl;
    existing.status = nextStatus;

    if (nextStatus === 'Scheduled') {
      existing.scheduledDate = rawScheduled
        ? new Date(rawScheduled)
        : existing.scheduledDate || now;
      existing.publishError = '';
    } else if (nextStatus === 'Published') {
      existing.publishedAt = existing.publishedAt || now;
      existing.scheduledDate = existing.scheduledDate || now;
      if (!existing.metrics?.impressions) {
        existing.metrics = { impressions: 145, engagement: 18, clicks: 7 };
      }
    } else {
      existing.scheduledDate = null;
      existing.publishedAt = null;
      existing.publishError = '';
    }

    await existing.save();
    await syncScheduleAndHistory(existing, 'updated');

    res.json({
      success: true,
      data: serializePost(existing),
    });
  } catch (err) {
    next(err);
  }
}

export async function deletePost(req, res, next) {
  try {
    const post = await Post.findByIdAndDelete(req.params.id);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found',
      });
    }

    await ScheduledPost.deleteOne({ postId: post._id });
    await PublishingHistory.create({
      postId: post._id,
      action: 'deleted',
      message: `Deleted "${post.title}"`,
      platforms: post.platform,
    });

    res.json({
      success: true,
      message: 'Post deleted successfully',
      id: String(post._id),
    });
  } catch (err) {
    next(err);
  }
}

export async function publishPostNow(req, res, next) {
  try {
    const result = await executePublishForPost(req.params.id);
    if (!result.ok) {
      return res.status(422).json({
        success: false,
        message: result.error,
        data: serializePost(result.post),
        results: result.results,
      });
    }

    res.json({
      success: true,
      message: `Published "${result.post.title}" successfully`,
      data: serializePost(result.post),
      results: result.results,
    });
  } catch (err) {
    next(err);
  }
}
