'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';

interface Entry {
  rank: number;
  username: string;
  points: number;
}

/** The top three on solid 3D steps. The table below stays the full record. */
export function Podium({ rows, me, onRisen }: { rows: Entry[]; me: string | null; onRisen: () => void }) {
  const ref = useRef<HTMLOListElement>(null);
  const [up, setUp] = useState(false);
  const top = rows.slice(0, 3);
  const shown = top.length === 3;

  // The steps wait until they are on screen.
  useEffect(() => {
    if (!shown || !ref.current) return;
    const seen = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return;
      seen.disconnect();
      setUp(true);
      // With motion off nothing animates, so there is no animation end to wait for.
      if (document.documentElement.dataset.motion === 'off') onRisen();
    }, { threshold: 0.4 });
    seen.observe(ref.current);
    return () => seen.disconnect();
  }, [shown, onRisen]);

  if (!shown) return null;
  return (
    <ol ref={ref} className="podium" aria-label="Top three" data-up={up || undefined}>
      {top.map((r, i) => (
        <li key={r.username} data-place={i + 1} data-you={me === r.username || undefined} style={{ '--delay': `${(2 - i) * 80}ms` } as CSSProperties} onAnimationEnd={i === 0 ? onRisen : undefined}>
          <span className="podium-name">{r.username}</span>
          <span className="podium-points">{r.points} pts</span>
          <span className="podium-step" aria-hidden>
            <span className="podium-top" />
            <span className="podium-face">{r.rank}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}
