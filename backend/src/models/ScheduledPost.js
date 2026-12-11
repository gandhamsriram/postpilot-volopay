import mongoose from 'mongoose';

const scheduledPostSchema = new mongoose.Schema(
  {
    postId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Post',
      required: true,
      unique: true,
    },
    platforms: {
      type: [String],
      required: true,
    },
    scheduledDate: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ['Pending', 'Processing', 'Published', 'Failed', 'Cancelled'],
      default: 'Pending',
    },
    attempts: {
      type: Number,
      default: 0,
      min: 0,
    },
    maxAttempts: {
      type: Number,
      default: 3,
      min: 1,
    },
    lastAttemptAt: {
      type: Date,
      default: null,
    },
    nextRetryAt: {
      type: Date,
      default: null,
    },
    lastError: {
      type: String,
      default: '',
    },
    lockId: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: 'ScheduledPosts',
  }
);

scheduledPostSchema.index({ scheduledDate: 1, status: 1 });

export const ScheduledPost = mongoose.model('ScheduledPost', scheduledPostSchema);
