import Link from 'next/link';
import type { ManifestItem } from '@/content/schema';
import { ItemState } from './ItemState';
import { renderCaption } from '@/lesson/caption';

export type ListItem = Pick<ManifestItem, 'id' | 'title' | 'summary' | 'difficulty' | 'lessonDurationMs'>;

export function ItemList<T extends ListItem>({
  items,
  hrefOf,
  empty,
  badge,
}: {
  items: T[];
  hrefOf: (i: T) => string;
  empty: string;
  /** Optional small label before the title (e.g. the domain, in cross-domain search results). */
  badge?: (i: T) => string;
}) {
  if (!items.length) return <div className="card empty">{empty}</div>;
  return (
    <ul className="list">
      {items.map((it, i) => (
        <li key={it.id}>
          <Link href={hrefOf(it)} className="list-item">
            <span className="list-index">{String(i + 1).padStart(3, '0')}</span>
            <span className="item-text" style={{ flex: 1, minWidth: 0 }}>
              <span className="title" style={{ display: 'block' }}>
                {badge ? (
                  <span className="tag" style={{ display: 'inline-block', marginBottom: 4 }}>
                    {badge(it)}
                  </span>
                ) : null}
                {badge ? <br /> : null}
                {it.title}
              </span>
              <span className="sub" style={{ display: 'block' }}>
                {renderCaption(it.summary)}
              </span>
            </span>
            <span className="row item-meta" style={{ gap: 10, flexWrap: 'nowrap' }}>
              {it.lessonDurationMs ? <span className="tag">{Math.max(1, Math.round(it.lessonDurationMs / 60000))} min</span> : null}
              <span className="tag" title="Difficulty">
                {'●'.repeat(it.difficulty)}
                <span className="faint">{'●'.repeat(5 - it.difficulty)}</span>
              </span>
              <ItemState id={it.id} />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
