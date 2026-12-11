import {
  FileText,
  CheckCircle2,
  Clock,
  FileEdit,
  ArrowUpRight,
  CalendarDays,
  Send,
  Activity,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { usePostPilot } from '../context/PostPilotContext';
import { WEEKLY_STATS_SERIES } from '../data/seedData';
import { PlatformBadge } from '../components/common/PlatformBadge';
import { StatusBadge } from '../components/common/StatusBadge';

function formatDateTime(iso) {
  if (!iso) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(iso));
}

export function DashboardPage({ onNavigate, onEditPost, onNewPost }) {
  const { posts, activities, accounts, dashboardStats, settings, publishNow } = usePostPilot();

  const totalPosts = dashboardStats?.totalPosts ?? posts.length;
  const publishedCount =
    dashboardStats?.publishedPosts ??
    posts.filter((p) => p.status === 'published').length;
  const scheduledPosts = posts
    .filter((p) => p.status === 'scheduled')
    .sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt));
  const scheduledCount =
    dashboardStats?.scheduledPosts ?? scheduledPosts.length;
  const draftCount =
    dashboardStats?.draftPosts ??
    posts.filter((p) => p.status === 'draft').length;

  const stats = [
    {
      label: 'Total Posts',
      value: totalPosts,
      icon: FileText,
      accent: 'text-slate-700 bg-slate-100',
      sub: 'Across all 4 channels',
      target: 'content',
    },
    {
      label: 'Published Posts',
      value: publishedCount,
      icon: CheckCircle2,
      accent: 'text-emerald-700 bg-emerald-50',
      sub: 'Live on social feeds',
      target: 'analytics',
    },
    {
      label: 'Scheduled Posts',
      value: scheduledCount,
      icon: Clock,
      accent: 'text-indigo-700 bg-indigo-50',
      sub: 'Queued in calendar',
      target: 'calendar',
    },
    {
      label: 'Draft Posts',
      value: draftCount,
      icon: FileEdit,
      accent: 'text-amber-700 bg-amber-50',
      sub: 'Ready for review',
      target: 'content',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 tracking-tight">
            Welcome back, {settings?.profile?.name || 'Sriram'}
          </h2>
          <p className="text-xs text-slate-500">
            Here is your content pipeline across Instagram, Facebook, LinkedIn, and X.
          </p>
        </div>
      </div>

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <button
              key={stat.label}
              onClick={() => onNavigate(stat.target)}
              className="group text-left bg-white rounded-xl p-5 border border-slate-200/80 shadow-soft hover:shadow-card hover:border-slate-300 transition-all"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">
                  {stat.label}
                </span>
                <span className={`p-2 rounded-lg ${stat.accent}`}>
                  <Icon className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="text-2xl font-semibold text-slate-900 tracking-tight">
                  {stat.value}
                </span>
                <span className="inline-flex items-center gap-0.5 text-xs font-medium text-slate-400 group-hover:text-brand-600 transition-colors">
                  View
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">{stat.sub}</p>
            </button>
          );
        })}
      </div>

      {/* Main Grid: Upcoming Posts + Publishing Trend & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Upcoming Posts */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200/80 shadow-soft flex flex-col">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Upcoming Scheduled Posts
              </h2>
              <p className="text-xs text-slate-500">
                Next posts queued to publish automatically
              </p>
            </div>
            <button
              onClick={() => onNavigate('calendar')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-600 hover:text-brand-700"
            >
              <CalendarDays className="w-3.5 h-3.5" />
              Open Calendar
            </button>
          </div>

          <div className="divide-y divide-slate-100 flex-1">
            {scheduledPosts.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-sm text-slate-500">
                  No scheduled posts in the queue.
                </p>
                <button
                  onClick={onNewPost}
                  className="mt-3 px-3.5 py-1.5 rounded-lg bg-brand-600 text-white text-xs font-medium hover:bg-brand-700"
                >
                  Schedule a Post
                </button>
              </div>
            ) : (
              scheduledPosts.slice(0, 5).map((post) => (
                <div
                  key={post.id}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-slate-900 truncate">
                        {post.title}
                      </span>
                      <StatusBadge status={post.status} />
                    </div>
                    <p className="text-xs text-slate-500 line-clamp-1">
                      {post.content}
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {post.platforms.map((p) => (
                        <PlatformBadge key={p} platform={p} size="xs" />
                      ))}
                      <span className="text-[11px] text-slate-400 ml-1">
                        {formatDateTime(post.scheduledAt)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => onEditPost(post)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => publishNow(post.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-brand-50 text-brand-700 hover:bg-brand-100 text-xs font-medium transition-colors"
                    >
                      <Send className="w-3 h-3" />
                      Publish
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Column: Recent Activity + Weekly Pulse */}
        <div className="lg:col-span-5 space-y-6">
          {/* Publishing Pulse */}
          <div className="bg-white rounded-xl border border-slate-200/80 shadow-soft p-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Weekly Publishing Pulse
                </h2>
                <p className="text-xs text-slate-500">
                  Published vs scheduled volume
                </p>
              </div>
              <span className="text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                {accounts.filter((a) => a.connected).length} channels active
              </span>
            </div>
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={WEEKLY_STATS_SERIES}>
                  <defs>
                    <linearGradient id="dashBrand" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis
                    dataKey="day"
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                    width={24}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '10px',
                      border: '1px solid #e2e8f0',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="published"
                    stroke="#4f46e5"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#dashBrand)"
                    name="Published"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-xl border border-slate-200/80 shadow-soft">
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                <Activity className="w-4 h-4 text-brand-600" />
                Recent Activity
              </span>
              <span className="text-[11px] text-slate-400">Live log</span>
            </div>
            <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
              {activities.slice(0, 6).map((item) => (
                <div key={item.id} className="px-5 py-3 flex items-start gap-3">
                  <span className="w-2 h-2 rounded-full bg-brand-500 mt-1.5 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-slate-700 leading-snug">
                      {item.message}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {formatDateTime(item.timestamp)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
