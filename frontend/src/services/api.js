const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok || payload.success === false) {
    throw new Error(payload.message || `Request failed (${res.status})`);
  }
  return payload;
}

export const api = {
  getPosts: () => request('/posts'),
  getDeletedPosts: () => request('/posts/deleted'),
  getPostById: (id) => request(`/posts/${id}`),
  createPost: (body) =>
    request('/posts', { method: 'POST', body: JSON.stringify(body) }),
  updatePost: (id, body) =>
    request(`/posts/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deletePost: (id) =>
    request(`/posts/${id}`, {
      method: 'DELETE',
      body: JSON.stringify({ deletedSource: 'Dashboard' }),
    }),
  restorePost: (id) => request(`/posts/${id}/restore`, { method: 'POST' }),
  permanentDeletePost: (id) =>
    request(`/posts/${id}/permanent`, { method: 'DELETE' }),
  publishPostNow: (id) => request(`/posts/${id}/publish`, { method: 'POST' }),

  getDashboard: () => request('/dashboard'),

  getPublishingHistory: (status = 'all') =>
    request(`/publishing-history${status !== 'all' ? `?status=${status}` : ''}`),
  retryPublishing: (postId) =>
    request(`/publishing-history/${postId}/retry`, { method: 'POST' }),

  getOAuthStatus: () => request('/oauth/status'),
  startOAuth: (platform) => request(`/oauth/${platform}/authorize`),

  getAccounts: () => request('/accounts'),
  updateAccount: (id, body) =>
    request(`/accounts/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  syncAccount: (id) => request(`/accounts/${id}/sync`, { method: 'POST' }),

  getSettings: () => request('/settings'),
  updateProfile: (body) =>
    request('/settings/profile', { method: 'PUT', body: JSON.stringify(body) }),
  updatePreferences: (body) =>
    request('/settings/preferences', {
      method: 'PUT',
      body: JSON.stringify(body),
    }),
};
