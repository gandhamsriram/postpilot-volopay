import mongoose from 'mongoose';

const platformResultSchema = new mongoose.Schema(
  {
    platform: { type: String, required: true },
    ok: { type: Boolean, required: true },
    externalPostId: { type: String, default: '' },
    error: { type: String, default: '' },
  },
  { _id: false }
);

const publishingHistorySchema = new mongoose.Schema(
  {
    postId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Post',
      default: null,
    },
    action: {
      type: String,
      required: true,
      enum: [
        'created',
        'updated',
        'scheduled',
        'published',
        'publish_attempt',
        'failed',
        'retry',
        'deleted',
        'restored',
        'permanently_deleted',
        'draft',
        'account',
        'settings',
      ],
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    platforms: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ['success', 'failed', 'pending'],
      default: 'success',
    },
    errorMessage: {
      type: String,
      default: '',
    },
    attemptNumber: {
      type: Number,
      default: 1,
    },
    platformResponses: {
      type: [platformResultSchema],
      default: [],
    },
  },
  {
    timestamps: true,
    collection: 'PublishingHistory',
  }
);

publishingHistorySchema.index({ createdAt: -1 });
publishingHistorySchema.index({ postId: 1, createdAt: -1 });

export const PublishingHistory = mongoose.model(
  'PublishingHistory',
  publishingHistorySchema
);
