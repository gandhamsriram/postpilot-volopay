import crypto from 'node:crypto';
import { SocialAccount } from '../models/SocialAccount.js';
import { PublishingHistory } from '../models/PublishingHistory.js';

const pendingStates = new Map();

function getOAuthConfig(platform) {
  const backendUrl =
    process.env.BACKEND_PUBLIC_URL || 'http://localhost:5000';
  const redirectUri = `${backendUrl}/api/oauth/${platform}/callback`;

  switch (platform) {
    case 'linkedin':
      return {
        clientId: process.env.LINKEDIN_CLIENT_ID,
        clientSecret: process.env.LINKEDIN_CLIENT_SECRET,
        redirectUri,
        authUrl: 'https://www.linkedin.com/oauth/v2/authorization',
        tokenUrl: 'https://www.linkedin.com/oauth/v2/accessToken',
        scope: 'openid profile w_member_social',
        envKeys: ['LINKEDIN_CLIENT_ID', 'LINKEDIN_CLIENT_SECRET'],
      };
    case 'x':
      return {
        clientId: process.env.X_CLIENT_ID,
        clientSecret: process.env.X_CLIENT_SECRET,
        redirectUri,
        authUrl: 'https://twitter.com/i/oauth2/authorize',
        tokenUrl: 'https://api.twitter.com/2/oauth2/token',
        scope: 'tweet.read tweet.write users.read offline.access',
        envKeys: ['X_CLIENT_ID', 'X_CLIENT_SECRET'],
      };
    case 'facebook':
    case 'instagram':
      return {
        clientId: process.env.META_APP_ID,
        clientSecret: process.env.META_APP_SECRET,
        redirectUri,
        authUrl: 'https://www.facebook.com/v21.0/dialog/oauth',
        tokenUrl: 'https://graph.facebook.com/v21.0/oauth/access_token',
        scope:
          platform === 'instagram'
            ? 'instagram_basic,instagram_content_publish,pages_show_list'
            : 'pages_manage_posts,pages_read_engagement,pages_show_list',
        envKeys: ['META_APP_ID', 'META_APP_SECRET'],
      };
    default:
      return null;
  }
}

export function getOAuthStatus(_req, res) {
  const platforms = ['instagram', 'facebook', 'linkedin', 'x'];
  const status = {};
  for (const p of platforms) {
    const cfg = getOAuthConfig(p);
    status[p] = {
      configured: Boolean(cfg?.clientId && cfg?.clientSecret),
      requiredEnv: cfg?.envKeys || [],
    };
  }
  res.json({ success: true, data: status });
}

export function startOAuth(req, res) {
  const { platform } = req.params;
  const cfg = getOAuthConfig(platform);
  if (!cfg) {
    return res
      .status(400)
      .json({ success: false, message: `Unsupported platform: ${platform}` });
  }

  if (!cfg.clientId || !cfg.clientSecret) {
    return res.status(400).json({
      success: false,
      message: `OAuth app credentials are not configured for ${platform}. Set ${cfg.envKeys.join(
        ' and '
      )} in backend/.env.`,
    });
  }

  const state = crypto.randomBytes(16).toString('hex');
  pendingStates.set(state, { platform, createdAt: Date.now() });

  const params = new URLSearchParams({
    response_type: 'code',
    client_id: cfg.clientId,
    redirect_uri: cfg.redirectUri,
    scope: cfg.scope,
    state,
  });

  if (platform === 'x') {
    params.set('code_challenge', 'postpilot_pkce_challenge');
    params.set('code_challenge_method', 'plain');
  }

  res.json({
    success: true,
    authorizeUrl: `${cfg.authUrl}?${params.toString()}`,
  });
}

export async function handleOAuthCallback(req, res, next) {
  try {
    const { platform } = req.params;
    const { code, state, error } = req.query;
    const frontendUrl =
      process.env.FRONTEND_PUBLIC_URL || 'http://localhost:5173';

    if (error) {
      return res.redirect(
        `${frontendUrl}/?oauth_error=${encodeURIComponent(String(error))}`
      );
    }

    const stateData = pendingStates.get(String(state));
    if (!stateData || stateData.platform !== platform) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired OAuth state parameter',
      });
    }
    pendingStates.delete(String(state));

    const cfg = getOAuthConfig(platform);
    if (!cfg?.clientId || !cfg?.clientSecret || !code) {
      return res.status(400).json({
        success: false,
        message: 'Missing authorization code or OAuth credentials',
      });
    }

    const bodyParams = new URLSearchParams({
      grant_type: 'authorization_code',
      code: String(code),
      redirect_uri: cfg.redirectUri,
      client_id: cfg.clientId,
      client_secret: cfg.clientSecret,
    });

    const tokenRes = await fetch(cfg.tokenUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: bodyParams.toString(),
    });
    const tokenData = await tokenRes.json().catch(() => ({}));

    if (!tokenRes.ok || !tokenData.access_token) {
      return res.redirect(
        `${frontendUrl}/?oauth_error=${encodeURIComponent(
          tokenData.error_description || 'Token exchange failed'
        )}`
      );
    }

    const expiresAt = tokenData.expires_in
      ? new Date(Date.now() + Number(tokenData.expires_in) * 1000)
      : null;

    await SocialAccount.findOneAndUpdate(
      { platform },
      {
        connected: true,
        lastSynced: new Date(),
        oauth: {
          accessToken: tokenData.access_token,
          refreshToken: tokenData.refresh_token || '',
          expiresAt,
          scope: cfg.scope,
          platformUserId: tokenData.user_id || '',
        },
      }
    );

    await PublishingHistory.create({
      action: 'account',
      message: `Authorized ${platform} via OAuth`,
      platforms: [platform],
      status: 'success',
    });

    res.redirect(`${frontendUrl}/?oauth_success=${platform}`);
  } catch (err) {
    next(err);
  }
}
