import Badge from './Badge';
import { DIFFICULTY_META, PERFORMANCE_META, RECOMMENDATION_META, categoryLabel } from '../utils/labels';

export function PerformanceBadge({ value }) {
  const meta = PERFORMANCE_META[value] || PERFORMANCE_META.not_completed;
  return <Badge tone={meta.tone}>{meta.label}</Badge>;
}

export function RecommendationBadge({ value }) {
  const meta = RECOMMENDATION_META[value] || { label: value, tone: 'neutral' };
  return <Badge tone={meta.tone}>{meta.label}</Badge>;
}

export function DifficultyBadge({ value }) {
  const meta = DIFFICULTY_META[value] || { label: value, tone: 'neutral' };
  return <Badge tone={meta.tone}>{meta.label}</Badge>;
}

export function CategoryBadge({ value }) {
  return <Badge tone="neutral">{categoryLabel(value)}</Badge>;
}
