import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Clock,
  RotateCcw,
  AlertTriangle,
} from 'lucide-react';
import { usePostPilot } from '../context/PostPilotContext';
import { PlatformBadge } from '../components/common/PlatformBadge';

function formatDateTime(iso) {
  if (!iso) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
  }).format(new Date(iso));
}

export function HistoryPage() {
  const { publishingHistory, retryPublishing } = usePostPilot();
  const [statusFilter, setStatusFilter] = useState('all');
  const [retryingId, setRetryingId] = useState(null);

  const filtered = useMemo(() => {
    if (statusFilter === 'all') return publishingHistory;
    return publishingHistory.filter((item) => item.status === statusFilter);
  }, [publishingHistory, statusFilter]);

  const handleRetry = async (postId) => {
    if (!postId) return;
    setRetryingId(postId);
    try {
      await retryPublishing(postId);
    } finally {
      setRetryingId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Filter Toolbar */}
      <div className="bg-white rounded-xl p-3.5 border border-slate-200/80 shadow-soft flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Publishing History & Audit Log
          </h2>
          <p className="text-xs text-slate-500">
            Every scheduled job, manual publish attempt, error detail, and retry
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          {[
            { id: 'all', label: 'All Attempts' },
            { id: 'success', label: 'Succeeded' },
            { id: 'failed', label: 'Failed' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                statusFilter === tab.id
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* History List */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-soft divide-y divide-slate-100">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-500">
            No publishing history entries match this filter.
          </div>
        ) : (
          filtered.map((item) => {
            const isFailed = item.status === 'failed';
            const canRetry =
              isFailed && item.postId && item.postStatus !== 'published';

            return (
              <div
                key={item.id}
                className="p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3 hover:bg-slate-50/60 transition-colors"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="mt-0.5 shrink-0">
                    {isFailed ? (
                      <XCircle className="w-4 h-4 text-rose-500" />
                    ) : item.status === 'pending' ? (
                      <Clock className="w-4 h-4 text-amber-500" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    )}
                  </div>

                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-slate-900">
                        {item.message}
                      </span>
                      <span
                        className={`text-[11px] px-2 py-0.5 rounded-full font-medium border ${
                          isFailed
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        }`}
                      >
                        {isFailed ? 'Failed' : 'Success'}
                      </span>
                      {item.attemptNumber > 1 && (
                        <span className="text-[11px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                          Attempt #{item.attemptNumber}
                        </span>
                      )}
                    </div>

                    {item.platforms?.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {item.platforms.map((p) => (
                          <PlatformBadge key={p} platform={p} size="xs" />
                        ))}
                      </div>
                    )}

                    {item.errorMessage && (
                      <div className="flex items-start gap-1.5 p-2 rounded-lg bg-rose-50/80 border border-rose-200/80 text-[11px] text-rose-700">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>{item.errorMessage}</span>
                      </div>
                    )}

                    <div className="text-[11px] text-slate-400">
                      {formatDateTime(item.createdAt)}
                    </div>
                  </div>
                </div>

                {canRetry && (
                  <button
                    onClick={() => handleRetry(item.postId)}
                    disabled={retryingId === item.postId}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white text-xs font-medium shrink-0 transition-colors"
                  >
                    <RotateCcw
                      className={`w-3.5 h-3.5 ${
                        retryingId === item.postId ? 'animate-spin' : ''
                      }`}
                    />
                    Retry Publish
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
