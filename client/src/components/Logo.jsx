import { Sprout } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Logo({ compact = false, to = '/' }) {
  return (
    <Link to={to} className="inline-flex items-center gap-3" aria-label="Stepwise home">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-highlight shadow-soft">
        <Sprout size={22} aria-hidden="true" />
      </span>
      {!compact && (
        <span className="leading-tight">
          <span className="block font-display text-lg font-extrabold tracking-tight text-ink">Stepwise</span>
          <span className="block text-[11px] font-medium text-muted">Learning, one step at a time</span>
        </span>
      )}
    </Link>
  );
}
