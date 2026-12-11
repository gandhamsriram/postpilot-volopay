import { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from 'recharts';
import { CheckCircle2, Eye, MousePointerClick, TrendingUp } from 'lucide-react';
import { usePostPilot } from '../context/PostPilotContext';
import { PLATFORM_LIST } from '../constants/platforms';
import { WEEKLY_STATS_SERIES } from '../data/seedData';
import { PlatformBadge } from '../components/common/PlatformBadge';

export function AnalyticsPage() {
  const { posts } = usePostPilot();
  const [range, setRange] = useState('7d');

  const publishedPosts = useMemo(
    () => posts.filter((p) => p.status === 'published'),
    [posts]
  );

  const totals = useMemo(() => {
    return publishedPosts.reduce(
      (acc, p) => {
        acc.impressions += p.metrics?.impressions || 0;
        acc.engagement += p.metrics?.engagement || 0;
        acc.clicks += p.metrics?.clicks || 0;
        return acc;
      },
      { impressions: 0, engagement: 0, clicks: 0 }
    );
  }, [publishedPosts]);

  const platformDistribution = useMemo(() => {
    return PLATFORM_LIST.map((p) => {
      const count = posts.filter((post) => post.platforms.includes(p.id)).length;
      const published = publishedPosts.filter((post) =>
        post.platforms.includes(p.id)
      ).length;
      return {
        name: p.name,
        total: count,
        published,
        color: p.color,
      };
    });
  }, [posts, publishedPosts]);

  const engagementRate =
    totals.impressions > 0
      ? ((totals.engagement / totals.impressions) * 100).toFixed(1)
      : '0.0';

  const kpis = [
    {
      label: 'Total Published Posts',
      value: publishedPosts.length,
      icon: CheckCircle2,
      tone: 'text-emerald-700 bg-emerald-50',
    },
    {
      label: 'Total Impressions',
      value: totals.impressions.toLocaleString(),
      icon: Eye,
      tone: 'text-indigo-700 bg-indigo-50',
    },
    {
      label: 'Total Engagements',
      value: totals.engagement.toLocaleString(),
      icon: TrendingUp,
      tone: 'text-brand-700 bg-brand-50',
    },
    {
      label: 'Avg Engagement Rate',
      value: `${engagementRate}%`,
      icon: MousePointerClick,
      tone: 'text-amber-700 bg-amber-50',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Performance & Publishing Insights
          </h2>
          <p className="text-xs text-slate-500">
            Real-time breakdown of your published content and channel distribution
          </p>
        </div>
        <div className="flex items-center p-0.5 rounded-lg bg-white border border-slate-200 shadow-soft">
          {[
            { id: '7d', label: 'Last 7 days' },
            { id: '30d', label: 'Last 30 days' },
            { id: '90d', label: 'Quarter' },
          ].map((opt) => (
            <button
              key={opt.id}
              onClick={() => setRange(opt.id)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                range === opt.id
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="bg-white rounded-xl p-5 border border-slate-200/80 shadow-soft"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">
                  {kpi.label}
                </span>
                <span className={`p-2 rounded-lg ${kpi.tone}`}>
                  <Icon className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-3 text-2xl font-semibold text-slate-900 tracking-tight">
                {kpi.value}
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Platform-wise Distribution Bar Chart */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200/80 shadow-soft p-5">
          <h3 className="text-sm font-semibold text-slate-900">
            Platform-wise Post Distribution
          </h3>
          <p className="text-xs text-slate-500 mb-4">
            Total posts vs published posts per social network
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={platformDistribution} barGap={6}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                  width={28}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Bar
                  dataKey="total"
                  name="All Posts"
                  fill="#6366f1"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="published"
                  name="Published"
                  fill="#10b981"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Share by Platform Pie */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200/80 shadow-soft p-5 flex flex-col">
          <h3 className="text-sm font-semibold text-slate-900">
            Channel Share
          </h3>
          <p className="text-xs text-slate-500 mb-2">
            Proportion of content across networks
          </p>
          <div className="h-52 flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={platformDistribution}
                  dataKey="total"
                  nameKey="name"
                  innerRadius={52}
                  outerRadius={80}
                  paddingAngle={4}
                >
                  {platformDistribution.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
            {platformDistribution.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between text-xs px-2 py-1 rounded bg-slate-50"
              >
                <span className="flex items-center gap-1.5 text-slate-700 font-medium">
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  {item.name}
                </span>
                <span className="text-slate-500">{item.total}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Publishing Statistics Over Time */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-soft p-5">
        <h3 className="text-sm font-semibold text-slate-900">
          Publishing & Engagement Statistics ({range})
        </h3>
        <p className="text-xs text-slate-500 mb-4">
          Daily engagement trend across connected social accounts
        </p>
        <div className="h-60">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={WEEKLY_STATS_SERIES}>
              <defs>
                <linearGradient id="engGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis
                dataKey="day"
                tick={{ fontSize: 12, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 12, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
                width={36}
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
                dataKey="engagement"
                stroke="#4f46e5"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#engGrad)"
                name="Engagements"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Published Posts Table */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-soft overflow-x-auto">
        <div className="px-5 py-4 border-b border-slate-100">
          <h3 className="text-sm font-semibold text-slate-900">
            Published Posts Breakdown
          </h3>
        </div>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500 bg-slate-50/70">
              <th className="py-3 px-5">Post Title</th>
              <th className="py-3 px-4">Channels</th>
              <th className="py-3 px-4">Impressions</th>
              <th className="py-3 px-4">Engagements</th>
              <th className="py-3 px-4">Clicks</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {publishedPosts.map((post) => (
              <tr key={post.id} className="hover:bg-slate-50/70">
                <td className="py-3 px-5 font-medium text-slate-900">
                  {post.title}
                </td>
                <td className="py-3 px-4">
                  <div className="flex flex-wrap gap-1">
                    {post.platforms.map((p) => (
                      <PlatformBadge key={p} platform={p} size="xs" />
                    ))}
                  </div>
                </td>
                <td className="py-3 px-4 text-slate-700">
                  {(post.metrics?.impressions || 0).toLocaleString()}
                </td>
                <td className="py-3 px-4 text-slate-700">
                  {(post.metrics?.engagement || 0).toLocaleString()}
                </td>
                <td className="py-3 px-4 text-slate-700">
                  {(post.metrics?.clicks || 0).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
