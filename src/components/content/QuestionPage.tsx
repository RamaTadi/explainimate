import Link from 'next/link';
import type { ManifestItem } from '@/content/schema';
import { getBody, getDomain, getItem } from '@/lib/content/server';
import { StandaloneReview } from './StandaloneReview';
import { RetiredNotice, hrefForItem } from './shared';
import { ItemState } from './ItemState';
import { THINKING_LABEL } from '@/components/review/ItemReview';
import { renderCaption } from '@/lesson/caption';

export function QuestionPage({ item, crumbs }: { item: ManifestItem; crumbs: { href: string; label: string }[] }) {
  const body = item.kind === 'thinking' ? getBody(item.id, 'thinking') : getBody(item.id, 'question');
  const related = (item.relatedConcepts ?? []).map((r) => getItem(r)).filter((x): x is ManifestItem => !!x);
  return (
    <article className="review-shell stack-lg">
      <header className="stack">
        <nav className="breadcrumbs" aria-label="Breadcrumbs">
          {crumbs.map((c) => (
            <span key={c.href}>
              <Link href={c.href}>{c.label}</Link> /
            </span>
          ))}
        </nav>
        <p className="eyebrow">
          {item.kind === 'thinking' ? THINKING_LABEL[item.thinkingType ?? ''] : getDomain(item.domain)?.title} · difficulty {item.difficulty}/5
        </p>
        <h1 className="h2">{item.title}</h1>
        <div className="row">
          <ItemState id={item.id} label />
          {item.tags.map((t) => (
            <span key={t} className="tag">
              {t}
            </span>
          ))}
        </div>
        <RetiredNotice item={item} />
      </header>
      <StandaloneReview body={body} section={item.section} domain={item.domain} contentVersion={item.contentVersion} />
      {related.length > 0 && (
        <section className="stack">
          <h2 className="h3">Learn the concepts behind it</h2>
          <ul className="list">
            {related.map((c) => (
              <li key={c.id}>
                <Link className="list-item" href={hrefForItem(c)}>
                  <span style={{ flex: 1 }}>
                    <span className="title" style={{ display: 'block' }}>
                      {c.title}
                    </span>
                    <span className="sub" style={{ display: 'block' }}>
                      {renderCaption(c.summary)}
                    </span>
                  </span>
                  <ItemState id={c.id} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
