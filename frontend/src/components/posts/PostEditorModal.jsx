import { useEffect, useState } from 'react';
import {
  X,
  Image as ImageIcon,
  Hash,
  Calendar,
  Send,
  Clock,
  Save,
  Trash2,
  Eye,
  Heart,
  MessageCircle,
  Share,
  Bookmark,
} from 'lucide-react';
import { PLATFORM_LIST, PLATFORMS } from '../../constants/platforms';
import { PlatformIcon } from '../common/PlatformBadge';
import { usePostPilot } from '../../context/PostPilotContext';

function toLocalDateTimeInput(isoString) {
  if (!isoString) {
    const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
    d.setMinutes(0, 0, 0);
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
      d.getHours()
    )}:${pad(d.getMinutes())}`;
  }
  const d = new Date(isoString);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export function PostEditorModal({ isOpen, onClose, editingPost, defaultDate }) {
  const { createPost, updatePost, publishNow, accounts, settings } = usePostPilot();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [platforms, setPlatforms] = useState(['linkedin']);
  const [hashtags, setHashtags] = useState([]);
  const [tagInput, setTagInput] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [scheduledLocal, setScheduledLocal] = useState('');
  const [previewPlatform, setPreviewPlatform] = useState('linkedin');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingPost) {
      setTitle(editingPost.title || '');
      setContent(editingPost.content || '');
      setPlatforms(editingPost.platforms?.length ? editingPost.platforms : ['linkedin']);
      setHashtags(editingPost.hashtags || []);
      setImageUrl(editingPost.imageUrl || '');
      setScheduledLocal(toLocalDateTimeInput(editingPost.scheduledAt));
      setPreviewPlatform(editingPost.platforms?.[0] || 'linkedin');
    } else {
      setTitle('');
      setContent('');
      setPlatforms(['linkedin', 'x']);
      const defaultTags = settings.preferences.defaultHashtags
        .split(/\s+/)
        .map((t) => t.replace(/^#/, '').trim())
        .filter(Boolean);
      setHashtags(defaultTags);
      setImageUrl('');
      setScheduledLocal(toLocalDateTimeInput(defaultDate));
      setPreviewPlatform('linkedin');
    }
    setTagInput('');
    setError('');
  }, [isOpen, editingPost, defaultDate, settings.preferences.defaultHashtags]);

  if (!isOpen) return null;

  const togglePlatform = (id) => {
    setPlatforms((prev) => {
      if (prev.includes(id)) {
        if (prev.length === 1) return prev;
        const next = prev.filter((p) => p !== id);
        if (previewPlatform === id) setPreviewPlatform(next[0]);
        return next;
      }
      setPreviewPlatform(id);
      return [...prev, id];
    });
  };

  const addHashtag = (raw) => {
    const cleaned = raw.replace(/^#+/, '').replace(/[^a-zA-Z0-9_]/g, '').trim();
    if (!cleaned) return;
    if (!hashtags.includes(cleaned)) {
      setHashtags((prev) => [...prev, cleaned]);
    }
    setTagInput('');
  };

  const handleTagKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addHashtag(tagInput);
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (targetStatus) => {
    if (!content.trim()) {
      setError('Please write your post caption before saving.');
      return;
    }

    const effectiveStatus = targetStatus === 'published' ? 'draft' : targetStatus;
    const payload = {
      title: title.trim() || content.trim().slice(0, 42),
      content: content.trim(),
      platforms,
      hashtags,
      imageUrl: imageUrl.trim(),
      status: effectiveStatus,
      scheduledAt:
        effectiveStatus === 'scheduled'
          ? new Date(scheduledLocal).toISOString()
          : null,
    };

    const saved = editingPost
      ? await updatePost(editingPost.id, payload)
      : await createPost(payload);

    if (targetStatus === 'published' && saved?.id) {
      await publishNow(saved.id);
    }
    onClose();
  };

  const activeAccount =
    accounts.find((a) => a.platform === previewPlatform) || accounts[0];
  const previewMeta = PLATFORMS[previewPlatform] || PLATFORMS.linkedin;
  const charCount = content.length + (hashtags.length ? hashtags.join(' #').length + 2 : 0);
  const xLimitExceeded = platforms.includes('x') && charCount > 280;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/45 backdrop-blur-[2px]">
      <div className="bg-white rounded-2xl shadow-popover border border-slate-200 w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              {editingPost ? 'Edit Post' : 'Create New Post'}
            </h2>
            <p className="text-xs text-slate-500">
              Compose, attach media, add hashtags, and preview across channels
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            aria-label="Close editor"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
          {/* Left Composer */}
          <div className="lg:col-span-7 p-5 space-y-4">
            {error && (
              <div className="px-3 py-2 rounded-lg bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            {/* Platforms */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Publish to
              </label>
              <div className="flex flex-wrap gap-2">
                {PLATFORM_LIST.map((p) => {
                  const selected = platforms.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => togglePlatform(p.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                        selected
                          ? `${p.bgLight} ${p.textLight} ${p.borderLight} ring-2 ring-brand-500/15`
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <PlatformIcon platform={p.id} className="w-3.5 h-3.5" />
                      {p.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Title */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Internal Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Q4 Product Launch Announcement"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
              />
            </div>

            {/* Caption */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Post Caption
                </label>
                <span
                  className={`text-[11px] font-medium ${
                    xLimitExceeded ? 'text-amber-600' : 'text-slate-400'
                  }`}
                >
                  {charCount} chars {platforms.includes('x') && '(X limit: 280)'}
                </span>
              </div>
              <textarea
                rows={5}
                value={content}
                onChange={(e) => {
                  setContent(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Write something engaging for your audience..."
                className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15 resize-none"
              />
            </div>

            {/* Hashtags */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Hashtags
              </label>
              <div className="flex flex-wrap items-center gap-1.5 p-2 rounded-lg border border-slate-200 bg-slate-50/50">
                {hashtags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-brand-50 text-brand-700 border border-brand-200 text-xs font-medium"
                  >
                    #{tag}
                    <button
                      type="button"
                      onClick={() =>
                        setHashtags((prev) => prev.filter((t) => t !== tag))
                      }
                      className="hover:text-brand-900"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
                <div className="flex items-center gap-1 flex-1 min-w-[140px]">
                  <Hash className="w-3.5 h-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={handleTagKeyDown}
                    onBlur={() => addHashtag(tagInput)}
                    placeholder="Add tag & press Enter"
                    className="w-full bg-transparent text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Media Upload */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Media Attachment
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <label className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer transition-colors shrink-0">
                  <ImageIcon className="w-4 h-4 text-slate-500" />
                  Upload Image
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="Or paste image URL (https://...)"
                  className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-brand-500"
                />
                {imageUrl && (
                  <button
                    type="button"
                    onClick={() => setImageUrl('')}
                    className="inline-flex items-center justify-center px-2.5 py-2 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs"
                    title="Remove image"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Schedule Date & Time */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Schedule Date & Time
              </label>
              <div className="relative max-w-xs">
                <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="datetime-local"
                  value={scheduledLocal}
                  onChange={(e) => setScheduledLocal(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-brand-500"
                />
              </div>
            </div>
          </div>

          {/* Right Live Preview */}
          <div className="lg:col-span-5 bg-slate-50/70 p-5 flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <Eye className="w-3.5 h-3.5 text-brand-600" />
                Live Post Preview
              </span>
              <div className="flex items-center gap-1">
                {platforms.map((pId) => (
                  <button
                    key={pId}
                    type="button"
                    onClick={() => setPreviewPlatform(pId)}
                    className={`p-1.5 rounded-md border text-xs transition-colors ${
                      previewPlatform === pId
                        ? 'bg-white border-slate-300 text-slate-900 shadow-sm'
                        : 'border-transparent text-slate-400 hover:text-slate-700'
                    }`}
                    title={`Preview on ${PLATFORMS[pId]?.name}`}
                  >
                    <PlatformIcon platform={pId} className="w-3.5 h-3.5" />
                  </button>
                ))}
              </div>
            </div>

            {/* Social Card Preview */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-soft overflow-hidden">
              <div className="p-3.5 flex items-center justify-between border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-500 to-indigo-600 text-white text-xs font-semibold flex items-center justify-center">
                    PP
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-slate-900">
                      {activeAccount?.accountName || 'PostPilot HQ'}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {previewMeta.handlePrefix}
                      {activeAccount?.handle || 'postpilot'} · Just now
                    </div>
                  </div>
                </div>
                <span className="text-[11px] font-medium text-slate-400">
                  {previewMeta.name}
                </span>
              </div>

              <div className="p-3.5 space-y-2.5">
                <p className="text-xs sm:text-[13px] text-slate-800 whitespace-pre-wrap leading-relaxed">
                  {content.trim() || 'Your post caption preview will appear here...'}
                </p>

                {hashtags.length > 0 && (
                  <p className="text-xs text-brand-600 font-medium leading-relaxed">
                    {hashtags.map((t) => `#${t}`).join(' ')}
                  </p>
                )}

                {imageUrl && (
                  <div className="rounded-lg overflow-hidden border border-slate-100 bg-slate-100 max-h-52">
                    <img
                      src={imageUrl}
                      alt="Post preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>

              <div className="px-3.5 py-2.5 border-t border-slate-100 flex items-center justify-between text-slate-400">
                <div className="flex items-center gap-4 text-xs">
                  <span className="inline-flex items-center gap-1">
                    <Heart className="w-3.5 h-3.5" /> 24
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MessageCircle className="w-3.5 h-3.5" /> 5
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Share className="w-3.5 h-3.5" /> 3
                  </span>
                </div>
                <Bookmark className="w-3.5 h-3.5" />
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 transition-colors"
          >
            Cancel
          </button>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleSubmit('draft')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
              Save Draft
            </button>
            <button
              type="button"
              onClick={() => handleSubmit('scheduled')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-medium transition-colors"
            >
              <Clock className="w-3.5 h-3.5" />
              Schedule Post
            </button>
            <button
              type="button"
              onClick={() => handleSubmit('published')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-medium shadow-sm transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              Publish Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
