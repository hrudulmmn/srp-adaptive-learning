const tones = {
  primary: 'bg-primary',
  secondary: 'bg-secondary',
  accent: 'bg-accent',
  success: 'bg-success',
};

export default function ProgressBar({ value = 0, tone = 'primary', label, className = '' }) {
  const safe = Math.min(100, Math.max(0, Math.round(value)));
  return (
    <div className={className}>
      {label && <p className="mb-1.5 text-xs font-medium text-muted">{label}</p>}
      <div
        className="h-2.5 overflow-hidden rounded-full bg-line"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={safe}
        aria-label={label || 'Progress'}
      >
        <div className={`h-full rounded-full transition-[width] duration-300 ${tones[tone]}`} style={{ width: `${safe}%` }} />
      </div>
    </div>
  );
}
