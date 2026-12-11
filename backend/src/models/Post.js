import mongoose from 'mongoose';

const VALID_PLATFORMS = ['instagram', 'facebook', 'linkedin', 'x'];
const VALID_STATUSES = ['Draft', 'Scheduled', 'Published', 'Failed'];

const postSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Post title is required'],
      trim: true,
      maxlength: [160, 'Title cannot exceed 160 characters'],
    },
    caption: {
      type: String,
      required: [true, 'Post caption is required'],
      trim: true,
      maxlength: [10000, 'Caption is too long'],
    },
    hashtags: {
      type: [String],
      default: [],
      set: (tags) =>
        Array.isArray(tags)
          ? [...new Set(tags.map((t) => String(t).replace(/^#+/, '').trim()).filter(Boolean))]
          : [],
    },
    platform: {
      type: [String],
      required: [true, 'At least one platform is required'],
      validate: {
        validator: (arr) =>
          Array.isArray(arr) &&
          arr.length > 0 &&
          arr.every((p) => VALID_PLATFORMS.includes(p)),
        message: 'Platform must be one or more of: instagram, facebook, linkedin, x',
      },
    },
    imageUrl: {
      type: String,
      default: '',
      trim: true,
    },
    status: {
      type: String,
      enum: {
        values: VALID_STATUSES,
        message: 'Status must be Draft, Scheduled, Published, or Failed',
      },
      default: 'Draft',
    },
    scheduledDate: {
      type: Date,
      default: null,
    },
    publishedAt: {
      type: Date,
      default: null,
    },
    publishError: {
      type: String,
      default: '',
    },
    platformPostIds: {
      type: Map,
      of: String,
      default: {},
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
    previousStatus: {
      type: String,
      enum: ['Draft', 'Scheduled', 'Published', 'Failed', null],
      default: null,
    },
    deletedBy: {
      type: String,
      default: '',
      trim: true,
    },
    deletedSource: {
      type: String,
      enum: ['Dashboard', 'Claude MCP', 'API', null],
      default: null,
    },
    metrics: {
      impressions: { type: Number, default: 0, min: 0 },
      engagement: { type: Number, default: 0, min: 0 },
      clicks: { type: Number, default: 0, min: 0 },
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
    collection: 'Posts',
  }
);

postSchema.index({ status: 1, createdAt: -1 });
postSchema.index({ scheduledDate: 1 });

export const Post = mongoose.model('Post', postSchema);
