export const CATEGORY_LABELS = {
  'daily-living': 'Daily living',
  cognitive: 'Thinking skills',
  communication: 'Communication',
  motor: 'Movement',
  academic: 'Early learning',
};

export const DIFFICULTY_META = {
  easy: { label: 'Gentle start', tone: 'secondary' },
  medium: { label: 'Growing', tone: 'accent' },
  challenging: { label: 'Stretch', tone: 'primary' },
};

export const PERFORMANCE_META = {
  independent: { label: 'Independent', tone: 'success' },
  some_assistance: { label: 'Some assistance', tone: 'accent' },
  continuous_assistance: { label: 'Continuous assistance', tone: 'info' },
  not_completed: { label: 'Not completed today', tone: 'neutral' },
};

export const ASSISTANCE_LABELS = {
  visual_prompt: 'Visual prompt',
  verbal_prompt: 'Verbal prompt',
  demonstration: 'Demonstration',
  physical_assistance: 'Physical assistance',
};

export const RECOMMENDATION_META = {
  next_activity: { label: 'Next activity', tone: 'primary' },
  practice_step: { label: 'Practise a step', tone: 'accent' },
  revision: { label: 'Revision', tone: 'info' },
  observe: { label: 'Observe a little longer', tone: 'highlight' },
  home_school_gap: { label: 'Home & school', tone: 'secondary' },
};

export const ART_OPTIONS = [
  { key: 'hands', label: 'Washing hands' },
  { key: 'teeth', label: 'Brushing teeth' },
  { key: 'bag', label: 'School bag' },
  { key: 'snack', label: 'Simple snack' },
  { key: 'sorting', label: 'Sorting colours' },
  { key: 'identify', label: 'Identifying objects' },
  { key: 'sequence', label: 'Sequencing' },
  { key: 'matching', label: 'Matching pairs' },
  { key: 'objects', label: 'Everyday objects' },
  { key: 'star', label: 'Celebration' },
];

export const categoryLabel = (value) => CATEGORY_LABELS[value] || value;
export const performanceLabel = (value) => PERFORMANCE_META[value]?.label || value;
export const assistanceLabel = (value) => ASSISTANCE_LABELS[value] || '';
export const recommendationLabel = (value) => RECOMMENDATION_META[value]?.label || value;

export const formatDate = (value, options = {}) => {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: options.year ? 'numeric' : undefined,
    ...options,
  });
};

export const relativeDate = (value) => {
  if (!value) return 'Not yet';
  const days = Math.floor((Date.now() - new Date(value).getTime()) / 86400000);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} week${days < 14 ? '' : 's'} ago`;
  return formatDate(value);
};

export const initials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

export const greeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
};
