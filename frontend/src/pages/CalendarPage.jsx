import { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Clock,
  Plus,
  X,
  AlertCircle,
} from 'lucide-react';
import { usePostPilot } from '../context/PostPilotContext';
import { PLATFORMS } from '../constants/platforms';
import { PlatformBadge } from '../components/common/PlatformBadge';
import { StatusBadge } from '../components/common/StatusBadge';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function isSameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function toLocalInput(iso) {
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export function CalendarPage({ onNewPostOnDate, onEditPost }) {
  const { posts, reschedulePost } = usePostPilot();

  const [viewMode, setViewMode] = useState('month'); // 'month' | 'week' | 'day'
  const [cursorDate, setCursorDate] = useState(() => new Date());
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [rescheduleInput, setRescheduleInput] = useState('');

  const calendarPosts = useMemo(
    () =>
      posts.filter(
        (p) =>
          p.status === 'scheduled' ||
          p.status === 'published' ||
          p.status === 'failed'
      ),
    [posts]
  );

  const calendarDays = useMemo(() => {
    if (viewMode === 'day') {
      return [new Date(cursorDate)];
    }
    if (viewMode === 'week') {
      const start = new Date(cursorDate);
      start.setDate(start.getDate() - start.getDay());
      return Array.from({ length: 7 }, (_, i) => {
        const d = new Date(start);
        d.setDate(start.getDate() + i);
        return d;
      });
    }

    const year = cursorDate.getFullYear();
    const month = cursorDate.getMonth();
    const firstDayOfMonth = new Date(year, month, 1);
    const startDay = new Date(firstDayOfMonth);
    startDay.setDate(1 - firstDayOfMonth.getDay());

    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(startDay);
      d.setDate(startDay.getDate() + i);
      return d;
    });
  }, [cursorDate, viewMode]);

  const navigate = (dir) => {
    const next = new Date(cursorDate);
    if (viewMode === 'day') {
      next.setDate(next.getDate() + dir);
    } else if (viewMode === 'week') {
      next.setDate(next.getDate() + dir * 7);
    } else {
      next.setMonth(next.getMonth() + dir);
    }
    setCursorDate(next);
  };

  const openReschedule = (post, e) => {
    e.stopPropagation();
    setRescheduleTarget(post);
    setRescheduleInput(toLocalInput(post.scheduledAt || new Date().toISOString()));
  };

  const handleDropOnDay = (day, e) => {
    e.preventDefault();
    const postId = e.dataTransfer.getData('text/plain');
    if (!postId) return;
    const target = posts.find((p) => p.id === postId);
    if (!target) return;

    const oldDate = target.scheduledAt ? new Date(target.scheduledAt) : new Date();
    const updated = new Date(day);
    updated.setHours(oldDate.getHours() || 10, oldDate.getMinutes() || 0, 0, 0);
    reschedulePost(postId, updated.toISOString());
  };

  const headerLabel =
    viewMode === 'day'
      ? new Intl.DateTimeFormat('en-US', {
          weekday: 'long',
          month: 'long',
          day: 'numeric',
          year: 'numeric',
        }).format(cursorDate)
      : viewMode === 'month'
        ? new Intl.DateTimeFormat('en-US', {
            month: 'long',
            year: 'numeric',
          }).format(cursorDate)
        : `Week of ${new Intl.DateTimeFormat('en-US', {
            month: 'short',
            day: 'numeric',
          }).format(calendarDays[0])}`;

  const today = new Date();

  const dayPostsForDaily = useMemo(() => {
    if (viewMode !== 'day') return [];
    return calendarPosts
      .filter((p) => {
        const targetIso = p.scheduledAt || p.publishedAt;
        return targetIso && isSameDay(new Date(targetIso), cursorDate);
      })
      .sort(
        (a, b) =>
          new Date(a.scheduledAt || a.publishedAt) -
          new Date(b.scheduledAt || b.publishedAt)
      );
  }, [viewMode, calendarPosts, cursorDate]);

  return (
    <div className="space-y-4">
      {/* Calendar Header */}
      <div className="bg-white rounded-xl p-3.5 border border-slate-200/80 shadow-soft flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden">
            <button
              onClick={() => navigate(-1)}
              className="p-2 hover:bg-slate-50 text-slate-600"
              aria-label="Previous"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCursorDate(new Date())}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 border-x border-slate-200"
            >
              Today
            </button>
            <button
              onClick={() => navigate(1)}
              className="p-2 hover:bg-slate-50 text-slate-600"
              aria-label="Next"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <h2 className="text-sm sm:text-base font-semibold text-slate-900">
            {headerLabel}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden xl:inline text-[11px] text-slate-400">
            Drag & drop posts onto another day to reschedule
          </span>
          <div className="flex items-center p-0.5 rounded-lg bg-slate-100 border border-slate-200">
            {[
              { id: 'month', label: 'Monthly' },
              { id: 'week', label: 'Weekly' },
              { id: 'day', label: 'Daily' },
            ].map((mode) => (
              <button
                key={mode.id}
                onClick={() => setViewMode(mode.id)}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                  viewMode === mode.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Daily View */}
      {viewMode === 'day' ? (
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-soft overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700">
              {dayPostsForDaily.length} post(s) on this day
            </span>
            <button
              onClick={() => {
                const d = new Date(cursorDate);
                d.setHours(10, 0, 0, 0);
                onNewPostOnDate(d.toISOString());
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-medium"
            >
              <Plus className="w-3.5 h-3.5" />
              Schedule on This Day
            </button>
          </div>

          {dayPostsForDaily.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-500">
              No posts scheduled or published on this day.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {dayPostsForDaily.map((post) => {
                const timeStr = new Intl.DateTimeFormat('en-US', {
                  hour: 'numeric',
                  minute: '2-digit',
                }).format(new Date(post.scheduledAt || post.publishedAt));

                return (
                  <div
                    key={post.id}
                    onClick={() => onEditPost(post)}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 cursor-pointer"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-slate-500">
                          {timeStr}
                        </span>
                        <span className="text-sm font-semibold text-slate-900">
                          {post.title}
                        </span>
                        <StatusBadge status={post.status} />
                      </div>
                      <p className="text-xs text-slate-600 line-clamp-1">
                        {post.content}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {post.platforms.map((p) => (
                          <PlatformBadge key={p} platform={p} size="xs" />
                        ))}
                      </div>
                      {post.status === 'failed' && post.publishError && (
                        <p className="inline-flex items-center gap-1 text-[11px] text-rose-600">
                          <AlertCircle className="w-3 h-3" />
                          {post.publishError}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={(e) => openReschedule(post, e)}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-100"
                      >
                        Reschedule
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* Monthly / Weekly Calendar Grid */
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-soft overflow-hidden">
          <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50/70">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="py-2.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 text-center sm:text-left"
              >
                {day}
              </div>
            ))}
          </div>

          <div
            className={`grid grid-cols-7 divide-x divide-y divide-slate-100 ${
              viewMode === 'week' ? 'min-h-[420px]' : ''
            }`}
          >
            {calendarDays.map((day) => {
              const isCurrentMonth = day.getMonth() === cursorDate.getMonth();
              const isToday = isSameDay(day, today);
              const dayPosts = calendarPosts.filter((p) => {
                const targetIso = p.scheduledAt || p.publishedAt;
                return targetIso && isSameDay(new Date(targetIso), day);
              });

              return (
                <div
                  key={day.toISOString()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => handleDropOnDay(day, e)}
                  className={`group p-2 transition-colors hover:bg-slate-50/60 flex flex-col ${
                    viewMode === 'week' ? 'min-h-[380px]' : 'min-h-[118px]'
                  } ${
                    !isCurrentMonth && viewMode === 'month'
                      ? 'bg-slate-50/50 text-slate-400'
                      : 'bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span
                      className={`w-6 h-6 rounded-full text-xs font-medium flex items-center justify-center ${
                        isToday ? 'bg-brand-600 text-white' : 'text-slate-700'
                      }`}
                    >
                      {day.getDate()}
                    </span>
                    <button
                      onClick={() => {
                        const d = new Date(day);
                        d.setHours(10, 0, 0, 0);
                        onNewPostOnDate(d.toISOString());
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-slate-200/70 text-slate-500 transition-opacity"
                      title="Schedule post on this date"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="space-y-1.5 flex-1">
                    {dayPosts.map((post) => {
                      const primaryPlatform = PLATFORMS[post.platforms[0]];
                      const timeStr = new Intl.DateTimeFormat('en-US', {
                        hour: 'numeric',
                        minute: '2-digit',
                      }).format(new Date(post.scheduledAt || post.publishedAt));

                      const cardTone =
                        post.status === 'published'
                          ? 'bg-emerald-50/70 border-emerald-200/80'
                          : post.status === 'failed'
                            ? 'bg-rose-50/80 border-rose-200/90'
                            : 'bg-indigo-50/70 border-indigo-200/80';

                      return (
                        <div
                          key={post.id}
                          draggable
                          onDragStart={(e) =>
                            e.dataTransfer.setData('text/plain', post.id)
                          }
                          onClick={() => onEditPost(post)}
                          title={
                            post.status === 'failed' && post.publishError
                              ? `Failed: ${post.publishError}`
                              : post.title
                          }
                          className={`cursor-pointer p-1.5 rounded-lg border text-left transition-all hover:shadow-sm ${cardTone}`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-500">
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  post.status === 'failed'
                                    ? 'bg-rose-500'
                                    : primaryPlatform?.dotColor || 'bg-brand-500'
                                }`}
                              />
                              {timeStr}
                            </span>
                            <button
                              onClick={(e) => openReschedule(post, e)}
                              className="text-[10px] font-medium text-brand-700 hover:underline"
                              title="Reschedule"
                            >
                              Move
                            </button>
                          </div>
                          <div className="text-[11px] font-medium text-slate-900 truncate mt-0.5">
                            {post.title}
                          </div>
                          {viewMode === 'week' && (
                            <div className="flex flex-wrap items-center gap-1 mt-1.5">
                              {post.platforms.map((p) => (
                                <PlatformBadge
                                  key={p}
                                  platform={p}
                                  showLabel={false}
                                  size="xs"
                                />
                              ))}
                              <StatusBadge status={post.status} />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-[2px]">
          <div className="bg-white rounded-xl border border-slate-200 shadow-popover w-full max-w-sm overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                <Clock className="w-4 h-4 text-brand-600" />
                Reschedule Post
              </span>
              <button
                onClick={() => setRescheduleTarget(null)}
                className="p-1 rounded text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-3">
              <p className="text-xs text-slate-600">
                Choose a new date and time for{' '}
                <strong className="text-slate-900">
                  {rescheduleTarget.title}
                </strong>
                :
              </p>
              <div className="relative">
                <CalendarIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="datetime-local"
                  value={rescheduleInput}
                  onChange={(e) => setRescheduleInput(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-brand-500"
                />
              </div>
            </div>
            <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button
                onClick={() => setRescheduleTarget(null)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-200/60"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (rescheduleInput) {
                    reschedulePost(
                      rescheduleTarget.id,
                      new Date(rescheduleInput).toISOString()
                    );
                  }
                  setRescheduleTarget(null);
                }}
                className="px-3.5 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-medium"
              >
                Save Schedule
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
