import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { INITIAL_SETTINGS } from '../data/seedData';
import { api } from '../services/api';

const PostPilotContext = createContext(null);

export function PostPilotProvider({ children }) {
  const [posts, setPosts] = useState([]);
  const [deletedPosts, setDeletedPosts] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [activities, setActivities] = useState([]);
  const [publishingHistory, setPublishingHistory] = useState([]);
  const [oauthStatus, setOAuthStatus] = useState({});
  const [dashboardStats, setDashboardStats] = useState({
    totalPosts: 0,
    publishedPosts: 0,
    scheduledPosts: 0,
    draftPosts: 0,
    deletedPosts: 0,
    platformStats: [],
  });
  const isRefreshingRef = useRef(false);
  const [settings, setSettings] = useState(INITIAL_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, tone = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refreshDashboard = useCallback(async () => {
    const [dashRes, histRes, delRes] = await Promise.all([
      api.getDashboard(),
      api.getPublishingHistory(),
      api.getDeletedPosts(),
    ]);
    const d = dashRes.data;
    setDashboardStats({
      totalPosts: d.totalPosts,
      publishedPosts: d.publishedPosts,
      scheduledPosts: d.scheduledPosts,
      draftPosts: d.draftPosts,
      deletedPosts: d.deletedPosts ?? (delRes.data?.length || 0),
      platformStats: d.platformStats || [],
    });
    setActivities(d.recentActivities || []);
    setPublishingHistory(histRes.data || []);
    setDeletedPosts(delRes.data || []);
  }, []);

  const silentRefresh = useCallback(async () => {
    if (isRefreshingRef.current) return;
    if (typeof document !== 'undefined' && document.visibilityState !== 'visible') {
      return;
    }
    isRefreshingRef.current = true;
    try {
      const [postsRes, delRes, dashRes, accRes, histRes] = await Promise.all([
        api.getPosts(),
        api.getDeletedPosts(),
        api.getDashboard(),
        api.getAccounts(),
        api.getPublishingHistory(),
      ]);
      setPosts(postsRes.data || []);
      setDeletedPosts(delRes.data || []);
      const d = dashRes.data;
      setDashboardStats({
        totalPosts: d.totalPosts,
        publishedPosts: d.publishedPosts,
        scheduledPosts: d.scheduledPosts,
        draftPosts: d.draftPosts,
        deletedPosts: d.deletedPosts ?? (delRes.data?.length || 0),
        platformStats: d.platformStats || [],
      });
      setActivities(d.recentActivities || []);
      setAccounts(accRes.data || []);
      setPublishingHistory(histRes.data || []);
    } catch {
      // Keep existing state on transient background poll failures
    } finally {
      isRefreshingRef.current = false;
    }
  }, []);

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [postsRes, delRes, dashRes, accRes, setRes, histRes, oauthRes] =
        await Promise.all([
          api.getPosts(),
          api.getDeletedPosts(),
          api.getDashboard(),
          api.getAccounts(),
          api.getSettings(),
          api.getPublishingHistory(),
          api.getOAuthStatus().catch(() => ({ data: {} })),
        ]);

      setPosts(postsRes.data || []);
      setDeletedPosts(delRes.data || []);
      const d = dashRes.data;
      setDashboardStats({
        totalPosts: d.totalPosts,
        publishedPosts: d.publishedPosts,
        scheduledPosts: d.scheduledPosts,
        draftPosts: d.draftPosts,
        deletedPosts: d.deletedPosts ?? (delRes.data?.length || 0),
        platformStats: d.platformStats || [],
      });
      setActivities(d.recentActivities || []);
      setAccounts(accRes.data || []);
      if (setRes.data) setSettings(setRes.data);
      setPublishingHistory(histRes.data || []);
      setOAuthStatus(oauthRes.data || {});
    } catch (err) {
      setError(
        err.message || 'Unable to connect to the PostPilot backend server.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  // Automatic 5-second background sync + immediate refresh when tab becomes active
  useEffect(() => {
    const intervalId = setInterval(() => {
      silentRefresh();
    }, 5000);

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        silentRefresh();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    window.addEventListener('focus', handleVisibilityOrFocus);

    return () => {
      clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.removeEventListener('focus', handleVisibilityOrFocus);
    };
  }, [silentRefresh]);

  const createPost = async (payload) => {
    try {
      const res = await api.createPost({
        title: payload.title.trim() || 'Untitled Post',
        caption: payload.content.trim(),
        platform: payload.platforms?.length ? payload.platforms : ['linkedin'],
        hashtags: payload.hashtags || [],
        imageUrl: payload.imageUrl || '',
        status: payload.status || 'draft',
        scheduledDate: payload.scheduledAt || null,
      });

      const created = res.data;
      setPosts((prev) => [created, ...prev]);
      await refreshDashboard();

      if (created.status === 'published') {
        addToast(`Published "${created.title}"`);
      } else if (created.status === 'scheduled') {
        addToast(`Scheduled "${created.title}"`);
      } else {
        addToast(`Saved draft "${created.title}"`);
      }
      return created;
    } catch (err) {
      addToast(err.message || 'Failed to create post', 'error');
      throw err;
    }
  };

  const updatePost = async (postId, updates) => {
    try {
      const res = await api.updatePost(postId, {
        ...(updates.title !== undefined && { title: updates.title }),
        ...(updates.content !== undefined && { caption: updates.content }),
        ...(updates.caption !== undefined && { caption: updates.caption }),
        ...(updates.platforms !== undefined && { platform: updates.platforms }),
        ...(updates.hashtags !== undefined && { hashtags: updates.hashtags }),
        ...(updates.imageUrl !== undefined && { imageUrl: updates.imageUrl }),
        ...(updates.status !== undefined && { status: updates.status }),
        ...(updates.scheduledAt !== undefined && {
          scheduledDate: updates.scheduledAt,
        }),
      });

      const updated = res.data;
      setPosts((prev) => prev.map((p) => (p.id === postId ? updated : p)));
      await refreshDashboard();
      addToast(`Updated "${updated.title}"`);
      return updated;
    } catch (err) {
      addToast(err.message || 'Failed to update post', 'error');
      throw err;
    }
  };

  const deletePost = async (postId) => {
    const target = posts.find((p) => p.id === postId);
    try {
      await api.deletePost(postId);
      setPosts((prev) => prev.filter((p) => p.id !== postId));
      await refreshDashboard();
      addToast(`Moved "${target?.title || 'post'}" to Recently Deleted`, 'info');
    } catch (err) {
      addToast(err.message || 'Failed to delete post', 'error');
    }
  };

  const restorePost = async (postId) => {
    try {
      const res = await api.restorePost(postId);
      const restored = res.data;
      setDeletedPosts((prev) => prev.filter((p) => p.id !== postId));
      setPosts((prev) => [restored, ...prev]);
      await refreshDashboard();
      addToast(`Restored "${restored.title}"`);
    } catch (err) {
      addToast(err.message || 'Failed to restore post', 'error');
    }
  };

  const permanentDeletePost = async (postId) => {
    const target = deletedPosts.find((p) => p.id === postId);
    try {
      await api.permanentDeletePost(postId);
      setDeletedPosts((prev) => prev.filter((p) => p.id !== postId));
      await refreshDashboard();
      addToast(
        `Permanently deleted "${target?.title || 'post'}"`,
        'info'
      );
    } catch (err) {
      addToast(err.message || 'Failed to permanently delete post', 'error');
    }
  };

  const duplicatePost = async (postId) => {
    const target = posts.find((p) => p.id === postId);
    if (!target) return;
    await createPost({
      title: `${target.title} (Copy)`,
      content: target.content,
      platforms: target.platforms,
      hashtags: target.hashtags,
      imageUrl: target.imageUrl,
      status: 'draft',
      scheduledAt: null,
    });
  };

  const reschedulePost = async (postId, newIsoDate) => {
    const target = posts.find((p) => p.id === postId);
    try {
      const res = await api.updatePost(postId, {
        status: 'scheduled',
        scheduledDate: newIsoDate,
      });
      setPosts((prev) => prev.map((p) => (p.id === postId ? res.data : p)));
      await refreshDashboard();
      if (target) addToast(`Rescheduled "${target.title}"`);
    } catch (err) {
      addToast(err.message || 'Failed to reschedule post', 'error');
    }
  };

  const publishNow = async (postId) => {
    const target = posts.find((p) => p.id === postId);
    try {
      const res = await api.publishPostNow(postId);
      setPosts((prev) => prev.map((p) => (p.id === postId ? res.data : p)));
      await refreshDashboard();
      if (target) addToast(`Published "${target.title}"`);
    } catch (err) {
      await loadWorkspace();
      addToast(err.message || 'Publishing failed: authorization required', 'error');
    }
  };

  const retryPublishing = async (postId) => {
    try {
      const res = await api.retryPublishing(postId);
      await loadWorkspace();
      addToast(res.message || 'Retry succeeded');
    } catch (err) {
      await loadWorkspace();
      addToast(err.message || 'Retry failed: authorization required', 'error');
    }
  };

  const authorizeOAuth = async (platform) => {
    try {
      const res = await api.startOAuth(platform);
      if (res.authorizeUrl) {
        window.location.href = res.authorizeUrl;
      }
    } catch (err) {
      addToast(err.message || `OAuth not configured for ${platform}`, 'error');
    }
  };

  const toggleAccountConnection = async (accountId, customHandle) => {
    const target = accounts.find((a) => a.id === accountId);
    if (!target) return;
    try {
      const nextConnected = !target.connected;
      const res = await api.updateAccount(accountId, {
        connected: nextConnected,
        ...(customHandle ? { handle: customHandle } : {}),
      });
      setAccounts((prev) =>
        prev.map((a) => (a.id === accountId ? res.data : a))
      );
      await refreshDashboard();
      addToast(
        `${nextConnected ? 'Connected' : 'Disconnected'} ${target.accountName}`,
        nextConnected ? 'success' : 'info'
      );
    } catch (err) {
      addToast(err.message || 'Failed to update account', 'error');
    }
  };

  const syncAccount = async (accountId) => {
    const target = accounts.find((a) => a.id === accountId);
    try {
      const res = await api.syncAccount(accountId);
      setAccounts((prev) =>
        prev.map((a) => (a.id === accountId ? res.data : a))
      );
      await refreshDashboard();
      if (target) addToast(`Synced ${target.accountName}`);
    } catch (err) {
      addToast(err.message || 'Failed to sync account', 'error');
    }
  };

  const toggleAutoPublish = async (accountId) => {
    const target = accounts.find((a) => a.id === accountId);
    if (!target) return;
    try {
      const res = await api.updateAccount(accountId, {
        autoPublish: !target.autoPublish,
      });
      setAccounts((prev) =>
        prev.map((a) => (a.id === accountId ? res.data : a))
      );
      addToast('Updated auto-publish preference');
    } catch (err) {
      addToast(err.message || 'Failed to update preference', 'error');
    }
  };

  const updateProfile = async (profileUpdates) => {
    try {
      const res = await api.updateProfile(profileUpdates);
      setSettings((prev) => ({ ...prev, profile: res.data }));
      await refreshDashboard();
      addToast('Profile saved');
    } catch (err) {
      addToast(err.message || 'Failed to save profile', 'error');
    }
  };

  const updatePreferences = async (prefUpdates) => {
    try {
      const res = await api.updatePreferences(prefUpdates);
      setSettings((prev) => ({ ...prev, preferences: res.data }));
      await refreshDashboard();
      addToast('Settings saved');
    } catch (err) {
      addToast(err.message || 'Failed to save settings', 'error');
    }
  };

  const resetDemoData = async () => {
    await loadWorkspace();
    addToast('Reloaded data from MongoDB', 'info');
  };

  const value = {
    posts,
    deletedPosts,
    accounts,
    activities,
    publishingHistory,
    oauthStatus,
    dashboardStats,
    settings,
    loading,
    error,
    loadWorkspace,
    toasts,
    addToast,
    dismissToast,
    createPost,
    updatePost,
    deletePost,
    restorePost,
    permanentDeletePost,
    duplicatePost,
    reschedulePost,
    publishNow,
    retryPublishing,
    authorizeOAuth,
    toggleAccountConnection,
    syncAccount,
    toggleAutoPublish,
    updateProfile,
    updatePreferences,
    resetDemoData,
  };

  return (
    <PostPilotContext.Provider value={value}>
      {children}
    </PostPilotContext.Provider>
  );
}

export function usePostPilot() {
  const ctx = useContext(PostPilotContext);
  if (!ctx) {
    throw new Error('usePostPilot must be used within PostPilotProvider');
  }
  return ctx;
}
