import mongoose from 'mongoose';

const socialAccountSchema = new mongoose.Schema(
  {
    platform: {
      type: String,
      required: true,
      unique: true,
      enum: ['instagram', 'facebook', 'linkedin', 'x'],
    },
    accountName: {
      type: String,
      required: true,
      trim: true,
    },
    handle: {
      type: String,
      required: true,
      trim: true,
    },
    connected: {
      type: Boolean,
      default: false,
    },
    followers: {
      type: Number,
      default: 0,
      min: 0,
    },
    autoPublish: {
      type: Boolean,
      default: true,
    },
    lastSynced: {
      type: Date,
      default: Date.now,
    },
    oauth: {
      accessToken: { type: String, default: '', select: false },
      refreshToken: { type: String, default: '', select: false },
      expiresAt: { type: Date, default: null },
      platformUserId: { type: String, default: '' },
      scope: { type: String, default: '' },
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
    collection: 'SocialAccounts',
  }
);

export const SocialAccount = mongoose.model('SocialAccount', socialAccountSchema);
