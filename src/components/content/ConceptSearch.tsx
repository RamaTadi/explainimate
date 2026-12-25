'use client';
import { useMemo, useState, type ReactNode } from 'react';
import { ItemList, type ListItem } from './ItemList';

export type SearchItem = ListItem & { domain: string; tags: string[] };

const MAX_GLOBAL = 60;

/**
 * Search box + tag chips over a list of concepts. Filters as you type (every word must match the
 * title, summary or tags). With `global`, nothing is listed until you type or pick a tag, and
 * `children` (the normal page content, e.g. the domain grid) shows instead.
 */
export function ConceptSearch({
  items,
  global = false,
  domainTitles = {},
  empty,
  children,
}: {
  items: SearchItem[];
  global?: boolean;
  domainTitles?: Record<string, string>;
  empty: string;
  children?: ReactNode;
}) {
  const [q, setQ] = useState('');
  const [tag, setTag] = useState<string | null>(null);

  const tags = useMemo(() => {
    const n = new Map<string, number>();
    for (const it of items) for (const t of it.tags) n.set(t, (n.get(t) ?? 0) + 1);
    return [...n.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, global ? 0 : 20);
  }, [items, global]);

  const hay = useMemo(() => items.map((it) => `${it.title} ${it.summary} ${it.tags.join(' ')}`.toLowerCase()), [items]);
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const filtering = words.length > 0 || tag !== null;
  const matched = filtering ? items.filter((it, i) => (!tag || it.tags.includes(tag)) && words.every((w) => hay[i]!.includes(w))) : items;
  const shown = global ? matched.slice(0, MAX_GLOBAL) : matched;

  return (
    <div className="stack">
      <input
        className="input"
        type="search"
        placeholder={global ? `Search all ${items.length} concepts…` : `Search ${items.length} concepts…`}
        aria-label="Search concepts"
        enterKeyHint="search"
        autoComplete="off"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        style={{ fontSize: 16 }}
      />
      {tags.length > 1 ? (
        <div className="row" style={{ gap: 6, flexWrap: 'nowrap', overflowX: 'auto', paddingBottom: 4 }}>
          {tags.map(([t, n]) => (
            <button
              key={t}
              type="button"
              className="tag"
              aria-pressed={tag === t}
              onClick={() => setTag(tag === t ? null : t)}
              style={{ cursor: 'pointer', flex: '0 0 auto', ...(tag === t ? { outline: '2px solid var(--c-accent, currentColor)' } : null) }}
            >
              {t} <span className="faint">{n}</span>
            </button>
          ))}
        </div>
      ) : null}
      {filtering ? (
        <div className="small faint" aria-live="polite">
          {matched.length} of {items.length} shown
          {global && matched.length > MAX_GLOBAL ? ` (first ${MAX_GLOBAL}; add a word to narrow)` : ''}
        </div>
      ) : null}
      {global && !filtering ? (
        children
      ) : shown.length === 0 ? (
        <div className="card empty">{items.length ? 'No concepts match. Try fewer words or clear the tag.' : empty}</div>
      ) : (
        <ItemList
          items={shown}
          hrefOf={(i) => `/concepts/${(i as SearchItem).domain}/${i.id}`}
          empty={empty}
          badge={global ? (i) => domainTitles[(i as SearchItem).domain] ?? '' : undefined}
        />
      )}
    </div>
  );
}
