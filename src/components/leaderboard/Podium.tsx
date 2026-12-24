import type { CSSProperties } from 'react';

interface Entry {
  rank: number;
  username: string;
  points: number;
}

/** The top three on solid 3D steps. The table below stays the full record. */
export function Podium({ rows, me }: { rows: Entry[]; me: string | null }) {
  const top = rows.slice(0, 3);
  if (top.length < 3) return null;
  return (
    <ol className="podium" aria-label="Top three">
      {top.map((r, i) => (
        <li key={r.username} data-place={i + 1} data-you={me === r.username || undefined} style={{ '--delay': `${(2 - i) * 90}ms` } as CSSProperties}>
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
