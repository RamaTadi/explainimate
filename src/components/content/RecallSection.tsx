'use client';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { Recall, Section } from '@/content/schema';
import { useProgress } from '@/lib/progress/context';
import { formatInterval, type RatingValue } from '@/lib/srs/scheduler';
import { Attempt } from '@/components/review/Attempt';
import { RatingBar } from '@/components/review/RatingBar';
import { readMissedCheckpoints } from './LessonSection';

function Prompt({ p, i, onRevealed }: { p: Recall['prompts'][number] & { promptHtml?: string; answerHtml?: string }; i: number; onRevealed: () => void }) {
  const [revealed, setRevealed] = useState(false);
  return (
    <div className="card stack">
      <p className="eyebrow" style={{ margin: 0 }}>
        Check yourself
      </p>
      {p.promptHtml ? (
        <p style={{ margin: 0, fontWeight: 560, fontSize: 'var(--fs-lg)' }} dangerouslySetInnerHTML={{ __html: p.promptHtml }} />
      ) : (
        <p style={{ margin: 0, fontWeight: 560, fontSize: 'var(--fs-lg)' }}>{p.prompt}</p>
      )}
      <Attempt
        revealed={revealed}
        onReveal={() => {
          setRevealed(true);
          onRevealed();
        }}
      >
        <div className="answer-block fade-in">
          <p className="answer-label">Model answer</p>
          {p.answerHtml ? (
            <div className="prose" dangerouslySetInnerHTML={{ __html: p.answerHtml }} />
          ) : (
            <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{p.answer}</p>
          )}
        </div>
      </Attempt>
    </div>
  );
}

export function RecallSection({ id, section, prompts, contentVersion }: { id: string; section: Section; prompts: Recall['prompts']; contentVersion: number }) {
  const { cards, review } = useProgress();
  const params = useSearchParams();
  const router = useRouter();
  const fromToday = params?.get('from') === 'today';
  const [revealedCount, setRevealedCount] = useState(0);
  const [rated, setRated] = useState<string | null>(null);
  const [missed, setMissed] = useState<string[]>([]);
  useEffect(() => {
    const read = () => setMissed(readMissedCheckpoints(id));
    read();
    window.addEventListener('xm-checkpoint', read);
    return () => window.removeEventListener('xm-checkpoint', read);
  }, [id]);
  const card = cards.get(id);
  const onRate = async (r: RatingValue) => {
    const c = await review(id, section, r, contentVersion);
    setRated(formatInterval(new Date(c.due).getTime() - Date.now()));
    // Came from a Today session: go straight back to it, no extra tap.
    if (fromToday) router.push('/today');
  };
  return (
    <section id="recall" className="stack" style={{ scrollMarginTop: 80 }}>
      <div>
        <p className="eyebrow">Active recall</p>
        <h2 className="h2">Test yourself</h2>
        <p className="muted small" style={{ margin: '6px 0 0' }}>
          Answer the question before revealing it. Then rate how well you recalled the concept — this schedules your next review.
        </p>
      </div>
      {missed.length > 0 && (
        <div className="notice">
          <strong>Predictions you missed in the lesson:</strong>
          <ul className="bullets" style={{ marginTop: 6 }}>
            {missed.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </div>
      )}
      {prompts.map((p, i) => (
        <Prompt key={p.id} p={p} i={i} onRevealed={() => setRevealedCount((n) => n + 1)} />
      ))}
      {rated ? (
        <div className="notice notice-success fade-in row">
          <span>
            Saved. You’ll see this again in <strong>{rated}</strong>.
          </span>
          <span className="spacer" />
          {fromToday ? (
            <Link className="btn btn-sm btn-primary" href="/today">
              Back to Today
            </Link>
          ) : (
            <button className="btn btn-sm" onClick={() => setRated(null)}>
              Rate again
            </button>
          )}
        </div>
      ) : revealedCount > 0 ? (
        <div className="card fade-in">
          <RatingBar card={card} itemId={id} section={section} onRate={onRate} />
        </div>
      ) : (
        <p className="tiny faint">Reveal at least one prompt to rate your recall.</p>
      )}
    </section>
  );
}
