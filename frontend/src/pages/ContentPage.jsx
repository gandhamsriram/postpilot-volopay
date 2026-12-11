import { useMemo, useState } from 'react';
import {
  Plus,
  Edit3,
  Trash2,
  Copy,
  Send,
  Eye,
  LayoutGrid,
  List,
  Calendar,
  X,
  RotateCcw,
  AlertTriangle,
} from 'lucide-react';
import { usePostPilot } from '../context/PostPilotContext';
import { PLATFORM_LIST } from '../constants/platforms';
import { PlatformBadge } from '../components/common/PlatformBadge';
import { StatusBadge } from '../components/common/StatusBadge';

function formatDate(iso) {
  if (!iso) return 'Not scheduled';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(iso));
}

export function ContentPage({ searchQuery, onNewPost, onEditPost }) {
  const {
    posts,
    deletedPosts,
    deletePost,
    restorePost,
    permanentDeletePost,
    duplicatePost,
    publishNow,
  } = usePostPilot();

  const [statusFilter, setStatusFilter] = useState('all');
  const [platformFilter, setPlatformFilter] = useState('all');
  const [viewMode, setViewMode] = useState('grid');
  const [previewPost, setPreviewPost] = useState(null);
  const [confirmPermanentTarget, setConfirmPermanentTarget] = useState(null);

  const filteredDeletedPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return deletedPosts.filter((post) => {
      if (platformFilter !== 'all' && !post.platforms.includes(platformFilter))
        return false;
      if (q) {
        const hay = `${post.title} ${post.content} ${post.hashtags.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [deletedPosts, platformFilter, searchQuery]);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((post) => {
      if (statusFilter !== 'all' && post.status !== statusFilter) return false;
      if (platformFilter !== 'all' && !post.platforms.includes(platformFilter))
        return false;
      if (q) {
        const hay = `${post.title} ${post.content} ${post.hashtags.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [posts, statusFilter, platformFilter, searchQuery]);

  const counts = useMemo(
    () => ({
      all: posts.length,
      published: posts.filter((p) => p.status === 'published').length,
      scheduled: posts.filter((p) => p.status === 'scheduled').length,
      draft: posts.filter((p) => p.status === 'draft').length,
      deleted: deletedPosts.length,
    }),
    [posts, deletedPosts]
  );

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-white rounded-xl p-3.5 border border-slate-200/80 shadow-soft flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'all', label: 'All Posts' },
            { id: 'published', label: 'Published' },
            { id: 'scheduled', label: 'Scheduled' },
            { id: 'draft', label: 'Drafts' },
            { id: 'deleted', label: 'Recently Deleted' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                statusFilter === tab.id
                  ? tab.id === 'deleted'
                    ? 'bg-rose-600 text-white'
                    : 'bg-slate-900 text-white'
                  : tab.id === 'deleted'
                    ? 'text-rose-600 hover:bg-rose-50'
                    : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab.label}{' '}
              <span className="opacity-70 ml-1">{counts[tab.id]}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <select
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 focus:outline-none focus:border-brand-500"
          >
            <option value="all">All Platforms</option>
            {PLATFORM_LIST.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <div className="flex items-center border border-slate-200 rounded-lg p-0.5 bg-slate-50">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-md ${
                viewMode === 'grid'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-400 hover:text-slate-700'
              }`}
              aria-label="Grid view"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-md ${
                viewMode === 'list'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-400 hover:text-slate-700'
              }`}
              aria-label="List view"
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            onClick={onNewPost}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-medium shadow-sm transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            New Post
          </button>
        </div>
      </div>

      {/* Recently Deleted Section */}
      {statusFilter === 'deleted' ? (
        filteredDeletedPosts.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200/80 p-12 text-center shadow-soft">
            <p className="text-sm font-medium text-slate-900">
              No recently deleted posts
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Deleted posts from the Dashboard or Claude MCP appear here and can be restored anytime.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredDeletedPosts.map((post) => (
              <article
                key={post.id}
                className="bg-white rounded-xl border border-rose-200/70 shadow-soft flex flex-col overflow-hidden"
              >
                <div className="p-4 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900 line-clamp-1">
                      {post.title}
                    </h3>
                    <StatusBadge status={post.previousStatus || post.status} />
                  </div>

                  <p className="text-xs text-slate-600 mt-2 line-clamp-3 leading-relaxed flex-1">
                    {post.content}
                  </p>

                  <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1">
                      {post.platforms.map((p) => (
                        <PlatformBadge key={p} platform={p} showLabel={false} size="xs" />
                      ))}
                    </div>
                    <span className="text-[11px] text-slate-400">
                      Deleted {formatDate(post.deletedAt)}
                      {post.deletedSource ? ` · ${post.deletedSource}` : ''}
                    </span>
                  </div>
                </div>

                <div className="px-4 py-2.5 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    onClick={() => restorePost(post.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-medium transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Restore
                  </button>
                  <button
                    onClick={() => setConfirmPermanentTarget(post)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-medium transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Permanently Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )
      ) : filteredPosts.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200/80 p-12 text-center shadow-soft">
          <p className="text-sm font-medium text-slate-900">No matching posts</p>
          <p className="text-xs text-slate-500 mt-1">
            Try clearing your filters or create a new post.
          </p>
          <button
            onClick={onNewPost}
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-600 text-white text-xs font-medium hover:bg-brand-700"
          >
            <Plus className="w-3.5 h-3.5" />
            Create Post
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredPosts.map((post) => (
            <article
              key={post.id}
              className="bg-white rounded-xl border border-slate-200/80 shadow-soft hover:shadow-card transition-all flex flex-col overflow-hidden"
            >
              {post.imageUrl && (
                <div className="h-40 bg-slate-100 overflow-hidden border-b border-slate-100">
                  <img
                    src={post.imageUrl}
                    alt={post.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="p-4 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900 line-clamp-1">
                    {post.title}
                  </h3>
                  <StatusBadge status={post.status} />
                </div>

                <p className="text-xs text-slate-600 mt-2 line-clamp-3 leading-relaxed flex-1">
                  {post.content}
                </p>

                {post.hashtags.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1">
                    {post.hashtags.slice(0, 4).map((tag) => (
                      <span
                        key={tag}
                        className="text-[11px] font-medium text-brand-600 bg-brand-50/70 px-1.5 py-0.5 rounded"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1">
                    {post.platforms.map((p) => (
                      <PlatformBadge key={p} platform={p} showLabel={false} size="xs" />
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                    <Calendar className="w-3 h-3" />
                    {formatDate(post.scheduledAt || post.publishedAt)}
                  </span>
                </div>
              </div>

              {/* Card Actions */}
              <div className="px-4 py-2.5 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setPreviewPost(post)}
                    className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-white transition-colors"
                    title="Preview post"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onEditPost(post)}
                    className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-white transition-colors"
                    title="Edit post"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => duplicatePost(post.id)}
                    className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-white transition-colors"
                    title="Duplicate as draft"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => deletePost(post.id)}
                    className="p-1.5 rounded-md text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                    title="Delete post"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {post.status !== 'published' && (
                  <button
                    onClick={() => publishNow(post.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-brand-600 hover:bg-brand-700 text-white text-[11px] font-medium transition-colors"
                  >
                    <Send className="w-3 h-3" />
                    Publish
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-soft overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500 bg-slate-50/70">
                <th className="py-3 px-4">Post</th>
                <th className="py-3 px-4">Platforms</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Schedule / Date</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredPosts.map((post) => (
                <tr key={post.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 max-w-xs">
                    <div className="font-semibold text-slate-900 truncate">
                      {post.title}
                    </div>
                    <div className="text-slate-500 truncate mt-0.5">
                      {post.content}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex flex-wrap gap-1">
                      {post.platforms.map((p) => (
                        <PlatformBadge key={p} platform={p} size="xs" />
                      ))}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge status={post.status} />
                  </td>
                  <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                    {formatDate(post.scheduledAt || post.publishedAt)}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        onClick={() => setPreviewPost(post)}
                        className="p-1.5 rounded hover:bg-slate-100 text-slate-500 hover:text-slate-900"
                        title="Preview"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onEditPost(post)}
                        className="p-1.5 rounded hover:bg-slate-100 text-slate-500 hover:text-slate-900"
                        title="Edit"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => deletePost(post.id)}
                        className="p-1.5 rounded hover:bg-rose-50 text-slate-500 hover:text-rose-600"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Quick Preview Modal */}
      {previewPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-[2px]">
          <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-popover overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-900">
                Post Preview — {previewPost.title}
              </span>
              <button
                onClick={() => setPreviewPost(null)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex flex-wrap gap-1.5">
                  {previewPost.platforms.map((p) => (
                    <PlatformBadge key={p} platform={p} size="xs" />
                  ))}
                </div>
                <StatusBadge status={previewPost.status} />
              </div>
              <p className="text-sm text-slate-800 whitespace-pre-wrap leading-relaxed">
                {previewPost.content}
              </p>
              {previewPost.hashtags.length > 0 && (
                <p className="text-xs text-brand-600 font-medium">
                  {previewPost.hashtags.map((t) => `#${t}`).join(' ')}
                </p>
              )}
              {previewPost.imageUrl && (
                <img
                  src={previewPost.imageUrl}
                  alt={previewPost.title}
                  className="w-full max-h-56 object-cover rounded-lg border border-slate-100"
                />
              )}
            </div>
            <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button
                onClick={() => {
                  const target = previewPost;
                  setPreviewPost(null);
                  onEditPost(target);
                }}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                Edit Post
              </button>
              <button
                onClick={() => setPreviewPost(null)}
                className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Permanent Delete Confirmation Modal */}
      {confirmPermanentTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-[2px]">
          <div className="bg-white rounded-xl max-w-sm w-full border border-slate-200 shadow-popover overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-700">
                <AlertTriangle className="w-4 h-4" />
                Permanently Delete Post?
              </span>
              <button
                onClick={() => setConfirmPermanentTarget(null)}
                className="p-1 rounded text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-2">
              <p className="text-xs text-slate-600 leading-relaxed">
                Are you sure you want to permanently delete{' '}
                <strong className="text-slate-900">
                  {confirmPermanentTarget.title}
                </strong>
                ? This removes the record from MongoDB and cannot be restored.
              </p>
            </div>
            <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button
                onClick={() => setConfirmPermanentTarget(null)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-200/60"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const id = confirmPermanentTarget.id;
                  setConfirmPermanentTarget(null);
                  permanentDeletePost(id);
                }}
                className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-medium"
              >
                Permanently Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
