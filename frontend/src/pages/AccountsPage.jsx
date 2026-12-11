import { useState } from 'react';
import {
  RefreshCw,
  Link2,
  Unlink,
  CheckCircle2,
  Users,
  ShieldCheck,
  ShieldAlert,
  X,
} from 'lucide-react';
import { usePostPilot } from '../context/PostPilotContext';
import { PLATFORMS } from '../constants/platforms';
import { PlatformIcon } from '../components/common/PlatformBadge';

export function AccountsPage() {
  const {
    accounts,
    posts,
    toggleAccountConnection,
    syncAccount,
    toggleAutoPublish,
    authorizeOAuth,
  } = usePostPilot();

  const [connectingAcc, setConnectingAcc] = useState(null);
  const [handleInput, setHandleInput] = useState('');

  const handleConnectClick = (acc) => {
    if (acc.connected) {
      toggleAccountConnection(acc.id);
    } else {
      setConnectingAcc(acc);
      setHandleInput(acc.handle);
    }
  };

  const confirmConnect = (e) => {
    e.preventDefault();
    if (!connectingAcc) return;
    toggleAccountConnection(connectingAcc.id, handleInput.trim());
    setConnectingAcc(null);
  };

  return (
    <div className="space-y-6">
      {/* Summary Banner */}
      <div className="bg-white rounded-xl p-5 border border-slate-200/80 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Connected Social Channels
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Authorize Instagram, Facebook, LinkedIn, and X to enable direct scheduling and publishing.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700">
            {accounts.filter((a) => a.connected).length} of {accounts.length} connected
          </div>
        </div>
      </div>

      {/* Platform Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {accounts.map((acc) => {
          const meta = PLATFORMS[acc.platform];
          const postCount = posts.filter((p) =>
            p.platforms.includes(acc.platform)
          ).length;

          return (
            <div
              key={acc.id}
              className="bg-white rounded-xl border border-slate-200/80 shadow-soft p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center border ${meta.bgLight} ${meta.textLight} ${meta.borderLight}`}
                  >
                    <PlatformIcon platform={acc.platform} className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-slate-900">
                        {meta.name}
                      </h3>
                      {acc.connected ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3" />
                          Connected
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-600">
                          Disconnected
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {acc.accountName} · {meta.handlePrefix}
                      {acc.handle}
                    </p>
                  </div>
                </div>

                {acc.connected && (
                  <button
                    onClick={() => syncAccount(acc.id)}
                    className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition-colors"
                    title="Sync followers & status"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Metrics Row */}
              <div className="grid grid-cols-3 gap-3 p-3 rounded-lg bg-slate-50/80 border border-slate-100 text-xs">
                <div>
                  <div className="text-slate-400 text-[11px]">Followers</div>
                  <div className="font-semibold text-slate-900 mt-0.5 inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-slate-400" />
                    {acc.followers.toLocaleString()}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400 text-[11px]">Assigned Posts</div>
                  <div className="font-semibold text-slate-900 mt-0.5">
                    {postCount}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400 text-[11px]">Auto-Publish</div>
                  <button
                    onClick={() => toggleAutoPublish(acc.id)}
                    disabled={!acc.connected}
                    className={`mt-0.5 font-semibold ${
                      !acc.connected
                        ? 'text-slate-400 cursor-not-allowed'
                        : acc.autoPublish
                          ? 'text-emerald-600'
                          : 'text-slate-500'
                    }`}
                  >
                    {acc.autoPublish ? 'Enabled' : 'Manual'}
                  </button>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-2">
                  {acc.hasOAuthToken ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                      <ShieldCheck className="w-3 h-3" />
                      OAuth Authorized
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                      <ShieldAlert className="w-3 h-3" />
                      OAuth Required
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {!acc.hasOAuthToken && (
                    <button
                      onClick={() => authorizeOAuth(acc.platform)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-brand-200 bg-brand-50 hover:bg-brand-100 text-brand-700 text-xs font-medium transition-colors"
                    >
                      Authorize OAuth
                    </button>
                  )}

                  <button
                    onClick={() => handleConnectClick(acc)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      acc.connected
                        ? 'border border-slate-200 text-slate-700 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200'
                        : 'bg-brand-600 hover:bg-brand-700 text-white shadow-sm'
                    }`}
                  >
                    {acc.connected ? (
                      <>
                        <Unlink className="w-3.5 h-3.5" />
                        Disconnect
                      </>
                    ) : (
                      <>
                        <Link2 className="w-3.5 h-3.5" />
                        Connect {meta.name}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Connect Modal */}
      {connectingAcc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-[2px]">
          <form
            onSubmit={confirmConnect}
            className="bg-white rounded-xl border border-slate-200 shadow-popover w-full max-w-sm overflow-hidden"
          >
            <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-900">
                Connect {PLATFORMS[connectingAcc.platform]?.name}
              </span>
              <button
                type="button"
                onClick={() => setConnectingAcc(null)}
                className="p-1 rounded text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-3">
              <p className="text-xs text-slate-500">
                Confirm your account handle to link this channel to PostPilot.
              </p>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Account Handle
                </label>
                <input
                  type="text"
                  required
                  value={handleInput}
                  onChange={(e) => setHandleInput(e.target.value)}
                  placeholder="yourbrand"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-brand-500"
                />
              </div>
            </div>
            <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConnectingAcc(null)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-200/60"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-medium"
              >
                Authorize & Connect
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
