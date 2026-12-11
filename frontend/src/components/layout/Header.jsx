import { Menu, Search, Plus } from 'lucide-react';

const TAB_TITLES = {
  dashboard: {
    title: 'Dashboard',
    subtitle: 'Overview of your publishing pipeline and recent activity',
  },
  content: {
    title: 'Content Management',
    subtitle: 'Create, edit, preview, and organize posts across channels',
  },
  calendar: {
    title: 'Content Calendar',
    subtitle: 'Plan and reschedule upcoming posts by week or month',
  },
  accounts: {
    title: 'Social Accounts',
    subtitle: 'Manage connected Instagram, Facebook, LinkedIn, and X profiles',
  },
  analytics: {
    title: 'Analytics',
    subtitle: 'Track publishing velocity and platform distribution',
  },
  history: {
    title: 'Publishing History',
    subtitle: 'Inspect scheduled job attempts, API errors, and retries',
  },
  settings: {
    title: 'Settings',
    subtitle: 'Profile, workspace preferences, connected accounts, and MCP',
  },
};

export function Header({
  activeTab,
  searchQuery,
  onSearchChange,
  onOpenMobileNav,
  onNewPost,
}) {
  const meta = TAB_TITLES[activeTab] || TAB_TITLES.dashboard;

  return (
    <header className="h-16 bg-white/90 backdrop-blur border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onOpenMobileNav}
          className="lg:hidden p-2 -ml-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="min-w-0">
          <h1 className="text-base sm:text-lg font-semibold text-slate-900 tracking-tight truncate">
            {meta.title}
          </h1>
          <p className="text-xs text-slate-500 hidden sm:block truncate">
            {meta.subtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        <div className="relative hidden md:block w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search posts or #hashtags..."
            className="w-full pl-9 pr-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15 transition-all"
          />
        </div>

        <button
          onClick={onNewPost}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-medium shadow-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">New Post</span>
        </button>
      </div>
    </header>
  );
}
