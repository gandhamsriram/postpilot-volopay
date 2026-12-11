import { POST_STATUSES } from '../../constants/platforms';

export function StatusBadge({ status }) {
  const meta = POST_STATUSES[status] || POST_STATUSES.draft;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-medium rounded-full border ${meta.badgeClass}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${meta.dotClass}`} />
      {meta.label}
    </span>
  );
}
