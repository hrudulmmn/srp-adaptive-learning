const tones = {
  neutral: 'border-line bg-canvas text-muted',
  success: 'border-success/20 bg-success/10 text-success',
  primary: 'border-primary/15 bg-primary/10 text-primary',
  secondary: 'border-secondary/60 bg-secondary/20 text-primary-deep',
  accent: 'border-accent/40 bg-accent/20 text-[#8B5429]',
  highlight: 'border-[#E3D293] bg-highlight text-[#7A6520]',
  info: 'border-info/20 bg-info/10 text-info',
  danger: 'border-danger/20 bg-danger/10 text-danger',
};

export default function Badge({ children, tone = 'neutral', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ${tones[tone] || tones.neutral} ${className}`}
    >
      {children}
    </span>
  );
}
