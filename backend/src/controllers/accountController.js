import { SocialAccount } from '../models/SocialAccount.js';
import { PublishingHistory } from '../models/PublishingHistory.js';

function serializeAccount(doc) {
  return {
    id: String(doc._id),
    _id: doc._id,
    platform: doc.platform,
    accountName: doc.accountName,
    handle: doc.handle,
    connected: doc.connected,
    followers: doc.followers,
    autoPublish: doc.autoPublish,
    lastSynced: doc.lastSynced,
    hasOAuthToken: Boolean(doc.oauth?.accessToken),
  };
}

export async function getAccounts(_req, res, next) {
  try {
    const accounts = await SocialAccount.find()
      .select('+oauth.accessToken')
      .sort({ platform: 1 });
    res.json({
      success: true,
      data: accounts.map(serializeAccount),
    });
  } catch (err) {
    next(err);
  }
}

export async function updateAccount(req, res, next) {
  try {
    const account = await SocialAccount.findById(req.params.id);
    if (!account) {
      return res.status(404).json({
        success: false,
        message: 'Social account not found',
      });
    }

    const wasConnected = account.connected;
    if (typeof req.body.connected === 'boolean') {
      account.connected = req.body.connected;
    }
    if (typeof req.body.handle === 'string' && req.body.handle.trim()) {
      account.handle = req.body.handle.replace(/^@/, '').trim();
    }
    if (typeof req.body.autoPublish === 'boolean') {
      account.autoPublish = req.body.autoPublish;
    }
    account.lastSynced = new Date();

    await account.save();

    if (typeof req.body.connected === 'boolean' && req.body.connected !== wasConnected) {
      await PublishingHistory.create({
        action: 'account',
        message: `${account.connected ? 'Connected' : 'Disconnected'} ${account.accountName}`,
        platforms: [account.platform],
      });
    }

    res.json({
      success: true,
      data: serializeAccount(account),
    });
  } catch (err) {
    next(err);
  }
}

export async function syncAccount(req, res, next) {
  try {
    const account = await SocialAccount.findById(req.params.id);
    if (!account) {
      return res.status(404).json({
        success: false,
        message: 'Social account not found',
      });
    }

    account.followers += Math.floor(Math.random() * 20) + 5;
    account.lastSynced = new Date();
    await account.save();

    await PublishingHistory.create({
      action: 'account',
      message: `Synced ${account.accountName}`,
      platforms: [account.platform],
    });

    res.json({
      success: true,
      data: serializeAccount(account),
    });
  } catch (err) {
    next(err);
  }
}
