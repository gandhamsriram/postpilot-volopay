import { useState } from 'react';
import { Save, Cpu, RotateCcw, CheckCircle2 } from 'lucide-react';
import { usePostPilot } from '../context/PostPilotContext';
import { PlatformBadge } from '../components/common/PlatformBadge';

export function SettingsPage({ onNavigate }) {
  const {
    settings,
    accounts,
    updateProfile,
    updatePreferences,
    resetDemoData,
  } = usePostPilot();

  const [profile, setProfile] = useState(settings.profile);
  const [preferences, setPreferences] = useState(settings.preferences);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateProfile(profile);
  };

  const handleSavePreferences = (e) => {
    e.preventDefault();
    updatePreferences(preferences);
  };

  return (
    <div className="max-w-4xl space-y-6">
      {/* User Profile */}
      <form
        onSubmit={handleSaveProfile}
        className="bg-white rounded-xl border border-slate-200/80 shadow-soft overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-slate-100">
          <h2 className="text-sm font-semibold text-slate-900">User Profile</h2>
          <p className="text-xs text-slate-500">
            Manage your personal details displayed across the PostPilot workspace
          </p>
        </div>
        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Full Name
            </label>
            <input
              type="text"
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-brand-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Email Address
            </label>
            <input
              type="email"
              value={profile.email}
              onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-brand-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Role
            </label>
            <input
              type="text"
              value={profile.role}
              onChange={(e) => setProfile({ ...profile, role: e.target.value })}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-brand-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Company / Studio
            </label>
            <input
              type="text"
              value={profile.company}
              onChange={(e) => setProfile({ ...profile, company: e.target.value })}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-brand-500"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Bio
            </label>
            <textarea
              rows={2}
              value={profile.bio}
              onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-brand-500 resize-none"
            />
          </div>
        </div>
        <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium"
          >
            <Save className="w-3.5 h-3.5" />
            Save Profile
          </button>
        </div>
      </form>

      {/* Account Settings */}
      <form
        onSubmit={handleSavePreferences}
        className="bg-white rounded-xl border border-slate-200/80 shadow-soft overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-slate-100">
          <h2 className="text-sm font-semibold text-slate-900">
            Account & Publishing Settings
          </h2>
          <p className="text-xs text-slate-500">
            Configure workspace defaults, timezone, and notifications
          </p>
        </div>
        <div className="p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Workspace Name
              </label>
              <input
                type="text"
                value={preferences.workspaceName}
                onChange={(e) =>
                  setPreferences({ ...preferences, workspaceName: e.target.value })
                }
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Scheduling Timezone
              </label>
              <select
                value={preferences.timezone}
                onChange={(e) =>
                  setPreferences({ ...preferences, timezone: e.target.value })
                }
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-brand-500"
              >
                <option value="America/New_York">Eastern Time (ET)</option>
                <option value="America/Los_Angeles">Pacific Time (PT)</option>
                <option value="Europe/London">London (GMT/BST)</option>
                <option value="Asia/Kolkata">India Standard Time (IST)</option>
                <option value="UTC">UTC</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Default Hashtags (auto-added to new posts)
            </label>
            <input
              type="text"
              value={preferences.defaultHashtags}
              onChange={(e) =>
                setPreferences({ ...preferences, defaultHashtags: e.target.value })
              }
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-brand-500"
            />
          </div>

          <div className="space-y-2.5 pt-1">
            <label className="flex items-center justify-between p-3 rounded-lg border border-slate-200/80 cursor-pointer hover:bg-slate-50">
              <div>
                <div className="text-xs font-semibold text-slate-900">
                  Daily Publishing Digest
                </div>
                <div className="text-[11px] text-slate-500">
                  Receive a morning summary of scheduled posts
                </div>
              </div>
              <input
                type="checkbox"
                checked={preferences.emailDigest}
                onChange={(e) =>
                  setPreferences({ ...preferences, emailDigest: e.target.checked })
                }
                className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-lg border border-slate-200/80 cursor-pointer hover:bg-slate-50">
              <div>
                <div className="text-xs font-semibold text-slate-900">
                  Publish Confirmation Alerts
                </div>
                <div className="text-[11px] text-slate-500">
                  Notify when a scheduled post goes live
                </div>
              </div>
              <input
                type="checkbox"
                checked={preferences.publishAlerts}
                onChange={(e) =>
                  setPreferences({ ...preferences, publishAlerts: e.target.checked })
                }
                className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
            </label>
          </div>
        </div>
        <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium"
          >
            <Save className="w-3.5 h-3.5" />
            Save Settings
          </button>
        </div>
      </form>

      {/* Connected Accounts Overview */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-soft p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Connected Accounts
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Active social channels linked to this workspace
          </p>
          <div className="flex flex-wrap gap-1.5 mt-3">
            {accounts
              .filter((a) => a.connected)
              .map((a) => (
                <PlatformBadge key={a.id} platform={a.platform} size="xs" />
              ))}
          </div>
        </div>
        <button
          onClick={() => onNavigate('accounts')}
          className="px-3.5 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 shrink-0"
        >
          Manage Accounts
        </button>
      </div>

      {/* MCP Server Integration */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-soft p-5 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-brand-50 text-brand-600">
              <Cpu className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Claude Integration via MCP Server
              </h2>
              <p className="text-xs text-slate-500">
                No external AI API keys are embedded in PostPilot. Claude connects through our local Model Context Protocol server.
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full shrink-0">
            <CheckCircle2 className="w-3 h-3" />
            MCP Ready
          </span>
        </div>
        <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/70 text-xs font-mono text-slate-600">
          Endpoint: {preferences.mcpEndpoint}
        </div>
      </div>

      {/* Reset Demo Data */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-soft p-5 flex items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Reset Workspace Data
          </h3>
          <p className="text-xs text-slate-500">
            Restore initial sample posts, accounts, and settings
          </p>
        </div>
        <button
          onClick={resetDemoData}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-medium"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Demo Data
        </button>
      </div>
    </div>
  );
}
