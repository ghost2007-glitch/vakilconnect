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

const STATUS_CONFIG = {
  confirmed: { label: 'Confirmed', classes: 'bg-success-container text-on-success-container' },
  Confirmed: { label: 'Confirmed', classes: 'bg-success-container text-on-success-container' },
  Verified: { label: 'Verified', classes: 'bg-success-container text-on-success-container' },
  pending: { label: 'Pending', classes: 'bg-warning-container text-on-warning-container' },
  Pending: { label: 'Pending', classes: 'bg-warning-container text-on-warning-container' },
  cancelled: { label: 'Cancelled', classes: 'bg-light-error-container text-light-on-error-container' },
  Cancelled: { label: 'Cancelled', classes: 'bg-light-error-container text-light-on-error-container' },
  Rejected: { label: 'Rejected', classes: 'bg-light-error-container text-light-on-error-container' },
  completed: { label: 'Completed', classes: 'bg-light-surface-container text-light-on-surface' },
  Completed: { label: 'Completed', classes: 'bg-light-surface-container text-light-on-surface' },
};

export function StatusBadge({ status }) {
  const config = STATUS_CONFIG[status] || {
    label: status,
    classes: 'bg-light-surface-container text-light-on-surface',
  };

  return (
    <span
      role="status"
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-md shrink-0 ${config.classes}`}
    >
      {config.label}
    </span>
  );
}
