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

interface Step {
  href: string;
  title: string;
}

/** Previous and next as two equal halves, with the way back to the list underneath. */
export function PrevNext({ label, prev, next, list }: { label: string; prev?: Step; next?: Step; list: Step }) {
  return (
    <nav aria-label={label} className="prev-next">
      {prev ? (
        <Link className="step" href={prev.href} rel="prev">
          <span className="tiny faint">← Previous</span>
          <span className="step-title">{prev.title}</span>
        </Link>
      ) : (
        <span />
      )}
      {next ? (
        <Link className="step step-next" href={next.href} rel="next">
          <span className="tiny faint">Next →</span>
          <span className="step-title">{next.title}</span>
        </Link>
      ) : (
        <span />
      )}
      <Link className="small muted step-list" href={list.href}>
        {list.title}
      </Link>
    </nav>
  );
}
