'use client';
import { useAllProgress } from '@/lib/progress/useDomainProgress';

/** Home: how many of the stars in the sky are lit. */
export function StarCount() {
  const { seen, total } = useAllProgress();
  if (!total) return null;
  return (
    <span className="vista-count">
      <strong>{seen.toLocaleString('en-US')}</strong> of {total.toLocaleString('en-US')} stars lit
    </span>
  );
}
