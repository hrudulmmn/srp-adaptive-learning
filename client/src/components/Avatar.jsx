import { initials } from '../utils/labels';

const palette = [
  'bg-primary text-white',
  'bg-highlight text-primary-deep',
  'bg-accent/30 text-[#8B5429]',
  'bg-secondary/40 text-primary-deep',
];

export default function Avatar({ name = '', size = 'md', index = 0, className = '' }) {
  const sizes = {
    sm: 'h-8 w-8 text-xs',
    md: 'h-11 w-11 text-sm',
    lg: 'h-16 w-16 text-lg',
  };
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-display font-bold ${sizes[size]} ${palette[index % palette.length]} ${className}`}
      aria-hidden="true"
    >
      {initials(name) || '?'}
    </span>
  );
}
