'use client';
import { useEffect, useMemo, useState } from 'react';
import type { Section } from '@/content/schema';
import { previewIntervals, RATINGS, type CardRecord, type RatingValue } from '@/lib/srs/scheduler';

/** Again / Hard / Good / Easy with next-interval previews. Keys 1–4. */
export function RatingBar({ card, itemId, section, onRate, disabled }: { card: CardRecord | null | undefined; itemId: string; section: Section; onRate: (r: RatingValue) => void | Promise<void>; disabled?: boolean }) {
  const [busy, setBusy] = useState(false);
  const previews = useMemo(() => previewIntervals(card, itemId, section, new Date()), [card, itemId, section]);
  const rate = async (r: RatingValue) => {
    if (busy || disabled) return;
    setBusy(true);
    try {
      await onRate(r);
    } finally {
      setBusy(false);
    }
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
      const r = Number(e.key);
      if (r >= 1 && r <= 4) {
        e.preventDefault();
        void rate(r as RatingValue);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  return (
    <div className="stack" style={{ gap: 8 }}>
      <p className="answer-label" style={{ margin: 0 }}>
        How well did you remember it?
      </p>
      <div className="ratings" role="group" aria-label="Rate your recall">
        {RATINGS.map((r) => (
          <button key={r.value} className="rating" data-r={r.value} onClick={() => void rate(r.value)} disabled={busy || disabled} aria-label={`${r.label}: see this again in ${previews[r.value]}`}>
            {r.label}
            <small>in {previews[r.value]}</small>
          </button>
        ))}
      </div>
      <p className="tiny faint" style={{ margin: 0 }}>
        The time under each button is when this card comes back for review. <strong>Again</strong> = forgot · <strong>Hard</strong> = got it with effort · <strong>Good</strong> = remembered · <strong>Easy</strong> = instantly. Keys <kbd>1</kbd>–<kbd>4</kbd>.
      </p>
    </div>
  );
}
