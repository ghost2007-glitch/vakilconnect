export function BarVerifiedBadge({ label, size = 'sm' }) {
  const padding = size === 'md' ? 'px-3 py-1' : 'px-2.5 py-0.5';
  const iconSize = size === 'md' ? 'text-body-md' : 'text-body-sm';

  return (
    <span
      role="status"
      className={`inline-flex items-center gap-1 ${padding} rounded-full bg-gold-soft border border-gold text-on-gold-soft font-label text-label-md tabular-nums`}
    >
      <span className={`material-symbols-outlined ${iconSize}`} aria-hidden="true">
        verified
      </span>
      <span>{label}</span>
    </span>
  );
}

export function StatusBadge({ status }) {
  const styles = {
    Confirmed: 'bg-success-container text-on-success-container',
    Verified: 'bg-success-container text-on-success-container',
    Accepted: 'bg-success-container text-on-success-container',
    'Awaiting Confirmation': 'bg-warning-container text-on-warning-container',
    Pending: 'bg-warning-container text-on-warning-container',
    Declined: 'bg-light-error-container text-light-on-error-container',
    Rejected: 'bg-light-error-container text-light-on-error-container',
    Cancelled: 'bg-light-error-container text-light-on-error-container',
    Completed: 'bg-light-surface-container text-light-on-surface',
  };

  const badgeClass = styles[status] || 'bg-light-surface-container text-light-on-surface';

  return (
    <span
      role="status"
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-md shrink-0 ${badgeClass}`}
    >
      {status}
    </span>
  );
}
