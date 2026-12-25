'use client';
import { useState } from 'react';
import type { ItemBody, Section } from '@/content/schema';
import { useProgress } from '@/lib/progress/context';
import { formatInterval, type RatingValue } from '@/lib/srs/scheduler';
import { ItemReview } from '@/components/review/ItemReview';

/** Question / thinking item page body: attempt → reveal → rate (same as in Today). */
export function StandaloneReview({ body, section, domain, contentVersion }: { body: ItemBody; section: Section; domain: string; contentVersion: number }) {
  const { cards, review } = useProgress();
  const [saved, setSaved] = useState<string | null>(null);
  const [round, setRound] = useState(0);
  const onRate = async (r: RatingValue) => {
    const c = await review(body.id, section, r, contentVersion);
    setSaved(formatInterval(new Date(c.due).getTime() - Date.now()));
  };
  return (
    <div className="review-card">
      {saved ? (
        <div className="stack" style={{ textAlign: 'center' }}>
          <p className="eyebrow">Saved</p>
          <p className="h3 drop-in">You’ll see this again in {saved}.</p>
          <button
            className="btn"
            onClick={() => {
              setSaved(null);
              setRound((n) => n + 1);
            }}
          >
            Try it again
          </button>
        </div>
      ) : (
        <ItemReview key={round} body={body} section={section} domain={domain} card={cards.get(body.id)} onRate={onRate} />
      )}
    </div>
  );
}
