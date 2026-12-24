import Link from 'next/link';
import { Suspense } from 'react';
import type { ManifestItem } from '@/content/schema';
import { getBody, getDomain, getItem, lessonMinutes, manifest } from '@/lib/content/server';
import { LessonSection } from './LessonSection';
import { RecallSection } from './RecallSection';
import { ItemState } from './ItemState';
import { ConceptNav } from './ConceptNav';
import { RetiredNotice, hrefForItem } from './shared';
import { renderCaption } from '@/lesson/caption';

/** Shared page for any concept-folder item (Concepts, DSA, Think-with-visuals). */
export function ConceptPage({ item, crumbs }: { item: ManifestItem; crumbs: { href: string; label: string }[] }) {
  const body = getBody(item.id, 'concept');
  const domain = getDomain(item.domain);
  const prereqs = item.prerequisites.map((p) => getItem(p)).filter((x): x is ManifestItem => !!x);
  const nextItem = manifest.items.find((q) => q.status === 'active' && q.domain === item.domain && q.prerequisites.includes(item.id) && q.chapters?.length);
  const nextConcept = nextItem ? { href: hrefForItem(nextItem), title: nextItem.title } : null;
  const multi = (item.chapters?.length ?? 0) > 1;
  const listCrumb = crumbs[crumbs.length - 1];
  const related = manifest.items.filter((q) => q.status === 'active' && q.relatedConcepts?.includes(item.id));
  return (
    <article className="stack-lg">
      <header className="stack" style={{ maxWidth: 820 }}>
        <nav className="breadcrumbs" aria-label="Breadcrumbs">
          {crumbs.map((c) => (
            <span key={c.href}>
              <Link href={c.href}>{c.label}</Link> /
            </span>
          ))}
        </nav>
        <p className="eyebrow">
          {domain?.title} · difficulty {item.difficulty}/5 · {multi ? `${item.chapters!.length} chapters · ` : ''}{lessonMinutes(item) < 2 ? 'short' : `${lessonMinutes(item)} min`} visual lesson
        </p>
        <h1 className="h1">{item.title}</h1>
        <p className="lede">{renderCaption(item.summary)}</p>
        <div className="row">
          <ItemState id={item.id} label />
          {item.tags.map((t) => (
            <span key={t} className="tag">
              {t}
            </span>
          ))}
        </div>
        <RetiredNotice item={item} />
        {prereqs.length > 0 && (
          <p className="small muted" style={{ margin: 0 }}>
            Builds on:{' '}
            {prereqs.map((p, i) => (
              <span key={p.id}>
                {i > 0 && ', '}
                <Link href={hrefForItem(p)}>{p.title}</Link>
              </span>
            ))}
          </p>
        )}
      </header>

      {listCrumb && <ConceptNav item={item} listHref={listCrumb.href} listLabel={listCrumb.label} />}

      <section className="prose" dangerouslySetInnerHTML={{ __html: body.explanationHtml }} />

      <section className="stack">
        <div className="section-head" style={{ marginBottom: 0 }}>
          <div>
            <p className="eyebrow">Visual lesson</p>
            <h2 className="h2">Watch it happen</h2>
          </div>
          <p className="tiny faint" style={{ margin: 0 }}>
            <kbd>Space</kbd> play · <kbd>←</kbd>/<kbd>→</kbd> step{multi ? <> · <kbd>⇧</kbd>+arrows chapter · <kbd>C</kbd> chapters</> : null} · <kbd>F</kbd> focus
          </p>
        </div>
        <LessonSection id={item.id} chapters={(item.chapters ?? []).map((c) => ({ slug: c.slug, title: c.title, durationMs: c.durationMs }))} nextConcept={nextConcept} />
      </section>

      <div style={{ maxWidth: 820 }}>
        <Suspense>
          <RecallSection id={item.id} section={item.section} prompts={body.recall} contentVersion={item.contentVersion} />
        </Suspense>
      </div>

      {listCrumb && <ConceptNav item={item} listHref={listCrumb.href} listLabel={listCrumb.label} />}

      {related.length > 0 && (
        <section className="card stack" style={{ maxWidth: 820 }}>
          <div>
            <p className="eyebrow">Think like a candidate</p>
            <h2 className="h3">Interview questions on this</h2>
          </div>
          <ul className="list">
            {related.map((q) => (
              <li key={q.id}>
                <Link className="list-item" href={hrefForItem(q)}>
                  <span className="title">{q.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
