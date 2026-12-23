import Link from 'next/link';
import type { ManifestItem } from '@/content/schema';
import { getItem } from '@/lib/content/server';

export function hrefForItem(i: ManifestItem): string {
  if (i.section === 'thinking') return `/think/${i.id}`;
  if (i.section === 'dsa') return `/concepts/dsa/${i.id}`;
  return i.kind === 'concept' ? `/concepts/${i.domain}/${i.id}` : `/questions/${i.domain}/${i.id}`;
}

export function RetiredNotice({ item }: { item: ManifestItem }) {
  if (item.status === 'active') return null;
  const target = item.replacedBy ? getItem(item.replacedBy) : undefined;
  return (
    <div className="notice">
      {item.status === 'merged' ? 'This item was merged into ' : 'This item is retired and no longer scheduled for review. '}
      {target && (
        <>
          {item.status !== 'merged' && 'See '}
          <Link href={hrefForItem(target)}>{target.title}</Link>.
        </>
      )}{' '}
      Your past progress on it is kept.
    </div>
  );
}
