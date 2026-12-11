import { useState } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { PostPilotProvider, usePostPilot } from './context/PostPilotContext';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { ToastContainer } from './components/common/ToastContainer';
import { PostEditorModal } from './components/posts/PostEditorModal';
import { DashboardPage } from './pages/DashboardPage';
import { ContentPage } from './pages/ContentPage';
import { CalendarPage } from './pages/CalendarPage';
import { AccountsPage } from './pages/AccountsPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { HistoryPage } from './pages/HistoryPage';
import { SettingsPage } from './pages/SettingsPage';

function PostPilotShell() {
  const { loading, error, loadWorkspace } = usePostPilot();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [defaultScheduleDate, setDefaultScheduleDate] = useState(null);

  const openNewPost = (isoDate = null) => {
    setEditingPost(null);
    setDefaultScheduleDate(isoDate);
    setEditorOpen(true);
  };

  const openEditPost = (post) => {
    setEditingPost(post);
    setDefaultScheduleDate(null);
    setEditorOpen(true);
  };

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    if (value.trim() && activeTab !== 'content') {
      setActiveTab('content');
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F8F9FB] text-slate-900">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onNewPost={() => openNewPost()}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          activeTab={activeTab}
          searchQuery={searchQuery}
          onSearchChange={handleSearchChange}
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onNewPost={() => openNewPost()}
        />

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {error && (
            <div className="mb-5 p-4 rounded-xl bg-rose-50 border border-rose-200 flex flex-wrap items-center justify-between gap-3 text-xs text-rose-800">
              <div className="flex items-center gap-2 font-medium">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{error}</span>
              </div>
              <button
                onClick={loadWorkspace}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-rose-200 text-rose-700 hover:bg-rose-100 font-medium"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-500">
              <div className="w-7 h-7 rounded-full border-2 border-brand-600 border-t-transparent animate-spin" />
              <p className="text-xs font-medium">Loading PostPilot workspace...</p>
            </div>
          ) : (
            <>
              {activeTab === 'dashboard' && (
                <DashboardPage
                  onNavigate={setActiveTab}
                  onEditPost={openEditPost}
                  onNewPost={() => openNewPost()}
                />
              )}
              {activeTab === 'content' && (
                <ContentPage
                  searchQuery={searchQuery}
                  onNewPost={() => openNewPost()}
                  onEditPost={openEditPost}
                />
              )}
              {activeTab === 'calendar' && (
                <CalendarPage
                  onNewPostOnDate={(iso) => openNewPost(iso)}
                  onEditPost={openEditPost}
                />
              )}
              {activeTab === 'accounts' && <AccountsPage />}
              {activeTab === 'analytics' && <AnalyticsPage />}
              {activeTab === 'history' && <HistoryPage />}
              {activeTab === 'settings' && (
                <SettingsPage onNavigate={setActiveTab} />
              )}
            </>
          )}
        </main>
      </div>

      <PostEditorModal
        isOpen={editorOpen}
        onClose={() => setEditorOpen(false)}
        editingPost={editingPost}
        defaultDate={defaultScheduleDate}
      />

      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <PostPilotProvider>
      <PostPilotShell />
    </PostPilotProvider>
  );
}
