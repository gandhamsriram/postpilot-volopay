import { User } from '../models/User.js';
import { PublishingHistory } from '../models/PublishingHistory.js';

async function getWorkspaceUser(req) {
  if (req.user) return req.user;
  const user = await User.findOne().sort({ createdAt: 1 });
  return user;
}

export async function getSettings(req, res, next) {
  try {
    const user = await getWorkspaceUser(req);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Workspace user not found',
      });
    }

    res.json({
      success: true,
      data: {
        profile: {
          name: user.name,
          email: user.email,
          role: user.role,
          company: user.company,
          bio: user.bio,
        },
        preferences: user.preferences,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const user = await getWorkspaceUser(req);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const { name, email, role, company, bio } = req.body;
    if (name !== undefined) user.name = name;
    if (email !== undefined) user.email = email;
    if (role !== undefined) user.role = role;
    if (company !== undefined) user.company = company;
    if (bio !== undefined) user.bio = bio;

    await user.save();
    await PublishingHistory.create({
      action: 'settings',
      message: 'Updated user profile',
    });

    res.json({
      success: true,
      data: {
        name: user.name,
        email: user.email,
        role: user.role,
        company: user.company,
        bio: user.bio,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function updatePreferences(req, res, next) {
  try {
    const user = await getWorkspaceUser(req);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.preferences = {
      ...user.preferences.toObject(),
      ...req.body,
    };

    await user.save();
    await PublishingHistory.create({
      action: 'settings',
      message: 'Updated workspace settings',
    });

    res.json({
      success: true,
      data: user.preferences,
    });
  } catch (err) {
    next(err);
  }
}
