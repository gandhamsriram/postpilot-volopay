import { SocialAccount } from '../models/SocialAccount.js';

function formatCaptionWithHashtags(post) {
  const tags = (post.hashtags || []).map((t) => `#${t}`).join(' ');
  return tags ? `${post.caption}\n\n${tags}` : post.caption;
}

async function publishToLinkedIn(account, text) {
  const authorUrn = account.oauth?.platformUserId
    ? `urn:li:person:${account.oauth.platformUserId}`
    : null;
  if (!authorUrn) {
    return {
      platform: 'linkedin',
      ok: false,
      error: 'LinkedIn member URN missing. Re-authorize LinkedIn OAuth.',
    };
  }

  const res = await fetch('https://api.linkedin.com/v2/ugcPosts', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${account.oauth.accessToken}`,
      'Content-Type': 'application/json',
      'X-Restli-Protocol-Version': '2.0.0',
    },
    body: JSON.stringify({
      author: authorUrn,
      lifecycleState: 'PUBLISHED',
      specificContent: {
        'com.linkedin.ugc.ShareContent': {
          shareCommentary: { text },
          shareMediaCategory: 'NONE',
        },
      },
      visibility: {
        'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC',
      },
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      platform: 'linkedin',
      ok: false,
      error: data.message || `LinkedIn API error (HTTP ${res.status})`,
    };
  }

  return {
    platform: 'linkedin',
    ok: true,
    externalPostId: data.id || '',
  };
}

async function publishToX(account, text) {
  const truncated = text.length > 280 ? `${text.slice(0, 277)}...` : text;
  const res = await fetch('https://api.twitter.com/2/tweets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${account.oauth.accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ text: truncated }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      platform: 'x',
      ok: false,
      error:
        data.detail || data.title || `X API error (HTTP ${res.status})`,
    };
  }

  return {
    platform: 'x',
    ok: true,
    externalPostId: data.data?.id || '',
  };
}

async function publishToFacebook(account, text, imageUrl) {
  const pageId = account.oauth?.platformUserId;
  if (!pageId) {
    return {
      platform: 'facebook',
      ok: false,
      error: 'Facebook Page ID missing. Re-authorize Facebook OAuth.',
    };
  }

  const endpoint = imageUrl
    ? `https://graph.facebook.com/v21.0/${pageId}/photos`
    : `https://graph.facebook.com/v21.0/${pageId}/feed`;

  const body = imageUrl
    ? { url: imageUrl, caption: text, access_token: account.oauth.accessToken }
    : { message: text, access_token: account.oauth.accessToken };

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.error) {
    return {
      platform: 'facebook',
      ok: false,
      error: data.error?.message || `Facebook API error (HTTP ${res.status})`,
    };
  }

  return {
    platform: 'facebook',
    ok: true,
    externalPostId: data.id || '',
  };
}

async function publishToInstagram(account, text, imageUrl) {
  const igUserId = account.oauth?.platformUserId;
  if (!igUserId) {
    return {
      platform: 'instagram',
      ok: false,
      error: 'Instagram Business Account ID missing. Re-authorize Instagram OAuth.',
    };
  }
  if (!imageUrl || imageUrl.startsWith('data:')) {
    return {
      platform: 'instagram',
      ok: false,
      error: 'Instagram Graph API requires a publicly reachable HTTPS imageUrl.',
    };
  }

  const createRes = await fetch(
    `https://graph.facebook.com/v21.0/${igUserId}/media`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        image_url: imageUrl,
        caption: text,
        access_token: account.oauth.accessToken,
      }),
    }
  );
  const createData = await createRes.json().catch(() => ({}));
  if (!createRes.ok || !createData.id) {
    return {
      platform: 'instagram',
      ok: false,
      error:
        createData.error?.message ||
        `Instagram media container error (HTTP ${createRes.status})`,
    };
  }

  const publishRes = await fetch(
    `https://graph.facebook.com/v21.0/${igUserId}/media_publish`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        creation_id: createData.id,
        access_token: account.oauth.accessToken,
      }),
    }
  );
  const publishData = await publishRes.json().catch(() => ({}));
  if (!publishRes.ok || !publishData.id) {
    return {
      platform: 'instagram',
      ok: false,
      error:
        publishData.error?.message ||
        `Instagram publish error (HTTP ${publishRes.status})`,
    };
  }

  return {
    platform: 'instagram',
    ok: true,
    externalPostId: publishData.id,
  };
}

/**
 * Publishes a post to each target platform using stored OAuth credentials.
 * Never simulates success: if OAuth credentials are missing or an API call fails,
 * returns ok: false with an explicit authorization/API error message.
 */
export async function publishPostToPlatforms(post) {
  const text = formatCaptionWithHashtags(post);
  const results = [];

  for (const platform of post.platform) {
    const account = await SocialAccount.findOne({ platform }).select(
      '+oauth.accessToken +oauth.refreshToken'
    );

    if (!account || !account.connected || !account.oauth?.accessToken) {
      results.push({
        platform,
        ok: false,
        error: `Account authorization required for ${platform}. Connect and authorize via OAuth in Social Accounts.`,
      });
      continue;
    }

    if (
      account.oauth.expiresAt &&
      new Date(account.oauth.expiresAt).getTime() <= Date.now()
    ) {
      results.push({
        platform,
        ok: false,
        error: `OAuth token expired for ${platform}. Please re-authorize in Social Accounts.`,
      });
      continue;
    }

    try {
      if (platform === 'linkedin') {
        results.push(await publishToLinkedIn(account, text));
      } else if (platform === 'x') {
        results.push(await publishToX(account, text));
      } else if (platform === 'facebook') {
        results.push(await publishToFacebook(account, text, post.imageUrl));
      } else if (platform === 'instagram') {
        results.push(await publishToInstagram(account, text, post.imageUrl));
      } else {
        results.push({
          platform,
          ok: false,
          error: `Unsupported platform: ${platform}`,
        });
      }
    } catch (err) {
      results.push({
        platform,
        ok: false,
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }

  const failed = results.filter((r) => !r.ok);
  return {
    allSucceeded: results.length > 0 && failed.length === 0,
    results,
    errorSummary: failed.map((f) => `${f.platform}: ${f.error}`).join(' | '),
  };
}
