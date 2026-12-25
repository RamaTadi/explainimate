'use client';
import { useAllProgress } from '@/lib/progress/useDomainProgress';

/** Home: one star for every item learned at least once. */
export function StarCount() {
  const { seen, total } = useAllProgress();
  if (!total) return null;
  return (
    <span className="star-count">
      <span aria-hidden>★ </span>
      <strong>{seen.toLocaleString('en-US')}</strong> of {total.toLocaleString('en-US')} stars lit
    </span>
  );
}
