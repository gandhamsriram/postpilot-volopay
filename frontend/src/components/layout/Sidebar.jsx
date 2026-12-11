import {
  LayoutDashboard,
  FileText,
  CalendarDays,
  Share2,
  BarChart3,
  History,
  Settings,
  Plus,
  Send,
  Cpu,
  X,
} from 'lucide-react';
import { usePostPilot } from '../../context/PostPilotContext';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'content', label: 'Content', icon: FileText },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays },
  { id: 'accounts', label: 'Social Accounts', icon: Share2 },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'history', label: 'Publishing History', icon: History },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar({
  activeTab,
  onSelectTab,
  onNewPost,
  mobileOpen,
  onCloseMobile,
}) {
  const { posts, accounts, settings } = usePostPilot();

  const draftCount = posts.filter((p) => p.status === 'draft').length;
  const connectedCount = accounts.filter((a) => a.connected).length;

  const handleNav = (id) => {
    onSelectTab(id);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/30 backdrop-blur-[1px] z-30 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-200/80 flex flex-col transition-transform duration-200 ease-out ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-600 to-indigo-500 flex items-center justify-center text-white shadow-sm">
              <Send className="w-4 h-4 -rotate-12" />
            </div>
            <div>
              <div className="text-sm font-semibold text-slate-900 tracking-tight leading-none">
                PostPilot
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                Plan Smarter. Publish Better.
              </div>
            </div>
          </div>
          <button
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            aria-label="Close navigation"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Primary Action */}
        <div className="p-3">
          <button
            onClick={() => {
              onNewPost();
              onCloseMobile();
            }}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 active:scale-[0.99] text-white text-sm font-medium shadow-sm transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Create Post</span>
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-1 space-y-0.5 overflow-y-auto">
          <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Workspace
          </div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon
                    className={`w-4 h-4 ${
                      isActive ? 'text-brand-600' : 'text-slate-400'
                    }`}
                  />
                  {item.label}
                </span>

                {item.id === 'content' && draftCount > 0 && (
                  <span
                    className={`text-[11px] px-1.5 py-0.5 rounded-md font-medium ${
                      isActive
                        ? 'bg-brand-100 text-brand-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {draftCount}
                  </span>
                )}
                {item.id === 'accounts' && (
                  <span className="text-[11px] px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600 font-medium">
                    {connectedCount}/4
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* MCP Status Card */}
        <div className="p-3 border-t border-slate-100 space-y-2.5">
          <button
            onClick={() => handleNav('settings')}
            className="w-full text-left p-2.5 rounded-lg bg-slate-50 hover:bg-slate-100/80 border border-slate-200/70 transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
                <Cpu className="w-3.5 h-3.5 text-brand-600" />
                MCP Server
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                {settings.preferences.mcpEnabled ? 'Ready' : 'Paused'}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1 truncate">
              Claude via Model Context Protocol
            </p>
          </button>

          {/* User Profile Footer */}
          <button
            onClick={() => handleNav('settings')}
            className="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-lg hover:bg-slate-100/70 transition-colors text-left"
          >
            <div className="w-8 h-8 rounded-full bg-slate-900 text-white text-xs font-semibold flex items-center justify-center shrink-0">
              {settings.profile.name
                .split(' ')
                .map((n) => n[0])
                .join('')
                .slice(0, 2)
                .toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-slate-900 truncate">
                {settings.profile.name}
              </div>
              <div className="text-[11px] text-slate-500 truncate">
                {settings.preferences.workspaceName}
              </div>
            </div>
          </button>
        </div>
      </aside>
    </>
  );
}
