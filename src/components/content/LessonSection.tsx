'use client';
import { useCallback, useEffect, useState } from 'react';
import { lessonLoaders } from '@/generated/lessons';
import { LessonPlayer, type ChapterSummary, type CheckpointResult, type LessonPosition } from '@/lesson/LessonPlayer';
import { useProgress } from '@/lib/progress/context';

const CP_KEY = (id: string) => `xm-checkpoints:${id}`;

/** Missed predictions from the lesson, surfaced again in the recall section. */
export function readMissedCheckpoints(id: string): string[] {
  try {
    return (JSON.parse(localStorage.getItem(CP_KEY(id)) ?? '[]') as CheckpointResult[]).filter((r) => r.correct === false).map((r) => r.prompt);
  } catch {
    return [];
  }
}

export const WATCHED_KEY = (id: string) => `xm-watched:${id}`;

export function LessonSection({ id, chapters, nextConcept }: { id: string; chapters: ChapterSummary[]; nextConcept?: { href: string; title: string } | null }) {
  const { store, ready } = useProgress();
  const [pos, setPos] = useState<LessonPosition | null | undefined>(undefined);
  useEffect(() => {
    if (!ready || !store) return;
    store
      .getLessonPosition(id)
      .then((p) => setPos(p ? { chapter: p.chapter, step: p.step } : null))
      .catch(() => setPos(null));
  }, [ready, store, id]);
  const onPos = useCallback((p: LessonPosition) => void store?.saveLessonPosition(id, p.chapter, p.step).catch(() => undefined), [store, id]);
  const onCheckpoint = useCallback(
    (r: CheckpointResult) => {
      try {
        const prev = JSON.parse(localStorage.getItem(CP_KEY(id)) ?? '[]') as CheckpointResult[];
        const next = [...prev.filter((x) => !(x.chapter === r.chapter && x.step === r.step)), r];
        localStorage.setItem(CP_KEY(id), JSON.stringify(next));
        window.dispatchEvent(new CustomEvent('xm-checkpoint', { detail: id }));
      } catch {
        /* storage unavailable */
      }
    },
    [id],
  );
  const onComplete = useCallback(() => {
    try {
      localStorage.setItem(WATCHED_KEY(id), '1');
      window.dispatchEvent(new CustomEvent('xm-watched', { detail: id }));
    } catch {
      /* storage unavailable */
    }
  }, [id]);
  const load = lessonLoaders[id];
  if (!load) return <div className="card empty">No visual lesson for this item yet.</div>;
  if (pos === undefined) return <div className="player" style={{ aspectRatio: '4 / 3.6' }} aria-busy />;
  return <LessonPlayer load={load} chapters={chapters} initialPosition={pos} onPositionChange={onPos} onCheckpoint={onCheckpoint} onComplete={onComplete} nextConcept={nextConcept} />;
}
