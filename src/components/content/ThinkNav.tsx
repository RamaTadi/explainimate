import Link from 'next/link';
import { manifest } from '@/lib/content/server';
import { THINK_TYPE_ORDER } from '@/lib/think-order';

/** Previous / next question in the same order as the Think index page. */
export function ThinkNav({ id }: { id: string }) {
  const active = manifest.items.filter((i) => i.section === 'thinking' && i.status === 'active');
  const siblings = THINK_TYPE_ORDER.flatMap((t) => active.filter((i) => i.thinkingType === t));
  const i = siblings.findIndex((s) => s.id === id);
  if (i < 0) return null;
  const prev = siblings[i - 1];
  const next = siblings[i + 1];
  return (
    <nav aria-label="Question navigation" className="row" style={{ maxWidth: 820, justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
      {prev ? (
        <Link className="btn btn-sm" href={`/think/${prev.id}`} rel="prev">
          ← {prev.title}
        </Link>
      ) : (
        <span />
      )}
      <Link className="small muted" href="/think">
        All questions ({i + 1}/{siblings.length})
      </Link>
      {next ? (
        <Link className="btn btn-sm" href={`/think/${next.id}`} rel="next">
          {next.title} →
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
