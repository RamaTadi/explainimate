'use client';
import { useMemo } from 'react';
import { activeItems } from '@/lib/srs/queue';
import { useProgress } from './context';

/** Per domain: how many items there are, how many were reviewed at least once, how many are in long-term review. */
export function useDomainProgress() {
  const { manifest, cards } = useProgress();
  return useMemo(() => {
    const out = new Map<string, { total: number; seen: number; learned: number }>();
    if (!manifest) return out;
    for (const it of activeItems(manifest)) {
      const p = out.get(it.d) ?? { total: 0, seen: 0, learned: 0 };
      p.total++;
      const c = cards.get(it.id);
      if (c && c.state !== 0) p.seen++;
      if (c && c.state === 2) p.learned++;
      out.set(it.d, p);
    }
    return out;
  }, [manifest, cards]);
}
/** Concepts of all subjects together, without the coding questions and the Think questions. */
export function useAllProgress() {
  const { manifest, cards } = useProgress();
  return useMemo(() => {
    const subjects = new Set(manifest?.domains.filter((d) => d.section === 'domains' && !d.id.endsWith('-coding')).map((d) => d.id));
    const all = manifest ? activeItems(manifest).filter((i) => i.k === 'concept' && subjects.has(i.d)) : [];
    return { total: all.length, seen: all.filter((i) => (cards.get(i.id)?.state ?? 0) !== 0).length };
  }, [manifest, cards]);
}
