'use client';
import { useEffect, useState } from 'react';
import { useProgress } from '@/lib/progress/context';
import { formatInterval, isDue, stateName } from '@/lib/srs/scheduler';

/** Small status dot + label for an item (new / learning / due / scheduled). */
export function ItemState({ id, label = false }: { id: string; label?: boolean }) {
  const { cards, ready } = useProgress();
  const c = cards.get(id);
  const [watched, setWatched] = useState(false);
  useEffect(() => {
    const read = () => setWatched(localStorage.getItem(`xm-watched:${id}`) === '1');
    read();
    window.addEventListener('xm-watched', read);
    return () => window.removeEventListener('xm-watched', read);
  }, [id]);
  let state = 'new';
  let text = watched ? 'Watched' : 'New';
  if (ready && c && c.state !== 0) {
    const now = new Date();
    if (isDue(c, now)) {
      state = 'due';
      text = 'Due';
    } else {
      state = stateName(c.state) === 'review' ? 'review' : 'learning';
      text = `In ${formatInterval(new Date(c.due).getTime() - now.getTime())}`;
    }
  }
  return (
    <span className="row" style={{ gap: 6, flexWrap: 'nowrap' }} title={text}>
      <span className="state-dot" data-state={state} aria-hidden />
      {label && <span className="tiny faint" style={{ whiteSpace: 'nowrap' }}>{text}</span>}
      {!label && <span className="sr-only">{text}</span>}
    </span>
  );
}

export function DomainMeter({ domain }: { domain: string }) {
  const { manifest, cards } = useProgress();
  if (!manifest) return <div className="meter" />;
  const items = manifest.items.filter((i) => i.d === domain && i.st === 'active');
  const seen = items.filter((i) => (cards.get(i.id)?.state ?? 0) !== 0).length;
  const learned = items.filter((i) => cards.get(i.id)?.state === 2).length;
  return (
    <div className="domain-meter">
      <div className="meter meter-split">
        <span style={{ width: `${items.length ? (learned / items.length) * 100 : 0}%` }} />
        <span style={{ width: `${items.length ? ((seen - learned) / items.length) * 100 : 0}%` }} />
      </div>
      <p className="tiny faint" style={{ margin: '6px 0 0' }}>
        {learned} learned · {seen} seen · {items.length} items
      </p>
    </div>
  );
}
