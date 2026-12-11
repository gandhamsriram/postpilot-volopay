import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: 100,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
      select: false,
    },
    role: {
      type: String,
      default: 'Head of Content',
      trim: true,
    },
    company: {
      type: String,
      default: 'PostPilot Studio',
      trim: true,
    },
    bio: {
      type: String,
      default: '',
      maxlength: 500,
    },
    preferences: {
      workspaceName: { type: String, default: 'PostPilot HQ' },
      timezone: { type: String, default: 'America/New_York' },
      defaultHashtags: { type: String, default: '#PostPilot #ContentStrategy' },
      emailDigest: { type: Boolean, default: true },
      publishAlerts: { type: Boolean, default: true },
      mcpEnabled: { type: Boolean, default: true },
      mcpEndpoint: { type: String, default: 'stdio://postpilot-mcp-server' },
    },
  },
  {
    timestamps: true,
    collection: 'Users',
  }
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

export const User = mongoose.model('User', userSchema);
