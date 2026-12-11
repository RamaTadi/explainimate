import Link from 'next/link';
import type { ManifestItem } from '@/content/schema';
import { itemsOf } from '@/lib/content/server';
import { hrefForItem } from './shared';

/** Previous / next concept in the same list order as the browse page, plus a way back to that list. */
export function ConceptNav({ item, listHref, listLabel }: { item: ManifestItem; listHref: string; listLabel: string }) {
  const siblings = itemsOf(item.domain, 'concept');
  const i = siblings.findIndex((s) => s.id === item.id);
  if (i < 0) return null;
  const prev = siblings[i - 1];
  const next = siblings[i + 1];
  return (
    <nav aria-label="Concept navigation" className="row" style={{ maxWidth: 820, justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
      {prev ? (
        <Link className="btn btn-sm" href={hrefForItem(prev)} rel="prev">
          ← {prev.title}
        </Link>
      ) : (
        <span />
      )}
      <Link className="small muted" href={listHref}>
        All {listLabel} ({i + 1}/{siblings.length})
      </Link>
      {next ? (
        <Link className="btn btn-sm" href={hrefForItem(next)} rel="next">
          {next.title} →
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
