import crypto from 'node:crypto';
import cron from 'node-cron';
import { Post } from '../models/Post.js';
import { ScheduledPost } from '../models/ScheduledPost.js';
import { PublishingHistory } from '../models/PublishingHistory.js';
import { publishPostToPlatforms } from './publishingService.js';

let cronTask = null;

/**
 * Atomically claims and publishes a post to its configured social platforms.
 * Prevents duplicate publishing via post status check + atomic ScheduledPost lock.
 */
export async function executePublishForPost(postId, { isRetry = false } = {}) {
  const post = await Post.findById(postId);
  if (!post || post.isDeleted) {
    const err = new Error('Post not found or has been deleted');
    err.statusCode = 404;
    throw err;
  }

  if (post.status === 'Published') {
    const err = new Error('Post is already published. Duplicate publishing prevented.');
    err.statusCode = 409;
    throw err;
  }

  const lockId = crypto.randomBytes(8).toString('hex');
  const existingSchedule = await ScheduledPost.findOne({ postId: post._id });

  let claimedSchedule = null;
  if (existingSchedule) {
    claimedSchedule = await ScheduledPost.findOneAndUpdate(
      {
        postId: post._id,
        status: { $in: ['Pending', 'Failed'] },
      },
      {
        $set: {
          status: 'Processing',
          lockId,
          lastAttemptAt: new Date(),
        },
        $inc: { attempts: 1 },
      },
      { new: true }
    );

    if (!claimedSchedule) {
      const err = new Error(
        'Post is currently being processed or already published.'
      );
      err.statusCode = 409;
      throw err;
    }
  }

  const attemptNumber = claimedSchedule?.attempts || 1;
  const result = await publishPostToPlatforms(post);
  const now = new Date();

  if (result.allSucceeded) {
    const platformPostIds = {};
    for (const r of result.results) {
      if (r.externalPostId) platformPostIds[r.platform] = r.externalPostId;
    }

    post.status = 'Published';
    post.publishedAt = now;
    post.scheduledDate = post.scheduledDate || now;
    post.publishError = '';
    post.platformPostIds = platformPostIds;
    await post.save();

    if (claimedSchedule) {
      claimedSchedule.status = 'Published';
      claimedSchedule.lastError = '';
      claimedSchedule.lockId = null;
      claimedSchedule.nextRetryAt = null;
      await claimedSchedule.save();
    }

    await PublishingHistory.create({
      postId: post._id,
      action: isRetry ? 'retry' : 'published',
      message: `Published "${post.title}" across ${post.platform.join(', ')}`,
      platforms: post.platform,
      status: 'success',
      attemptNumber,
      platformResponses: result.results,
    });

    return { ok: true, post, results: result.results };
  }

  // Failure path: never claim success without platform API confirmation
  post.status = 'Failed';
  post.publishError = result.errorSummary;
  await post.save();

  if (claimedSchedule) {
    const canRetry = claimedSchedule.attempts < claimedSchedule.maxAttempts;
    claimedSchedule.status = 'Failed';
    claimedSchedule.lastError = result.errorSummary;
    claimedSchedule.lockId = null;
    claimedSchedule.nextRetryAt = canRetry
      ? new Date(Date.now() + claimedSchedule.attempts * 2 * 60 * 1000)
      : null;
    await claimedSchedule.save();
  }

  await PublishingHistory.create({
    postId: post._id,
    action: isRetry ? 'retry' : 'failed',
    message: `Publishing failed for "${post.title}"`,
    platforms: post.platform,
    status: 'failed',
    errorMessage: result.errorSummary,
    attemptNumber,
    platformResponses: result.results,
  });

  return {
    ok: false,
    post,
    error: result.errorSummary,
    results: result.results,
  };
}

/**
 * Finds all due ScheduledPosts (Pending or eligible Failed retries) and processes them.
 */
export async function runDueScheduledPosts() {
  const now = new Date();
  const dueJobs = await ScheduledPost.find({
    scheduledDate: { $lte: now },
    $or: [
      { status: 'Pending' },
      {
        status: 'Failed',
        nextRetryAt: { $lte: now },
        $expr: { $lt: ['$attempts', '$maxAttempts'] },
      },
    ],
  }).limit(20);

  for (const job of dueJobs) {
    try {
      await executePublishForPost(job.postId, {
        isRetry: job.status === 'Failed',
      });
    } catch (err) {
      console.error(
        `Scheduler error for post ${job.postId}:`,
        err instanceof Error ? err.message : err
      );
    }
  }
}

export function startScheduler() {
  if (cronTask) return cronTask;
  cronTask = cron.schedule('* * * * *', () => {
    runDueScheduledPosts().catch((err) => {
      console.error('Background scheduler tick failed:', err);
    });
  });
  console.log('PostPilot background scheduler started (every 1 minute)');
  return cronTask;
}
