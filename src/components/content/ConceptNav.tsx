import type { ManifestItem } from '@/content/schema';
import { itemsOf } from '@/lib/content/server';
import { PrevNext, hrefForItem } from './shared';

/** Previous / next concept in the same list order as the browse page, plus a way back to that list. */
export function ConceptNav({ item, listHref, listLabel }: { item: ManifestItem; listHref: string; listLabel: string }) {
  const siblings = itemsOf(item.domain, 'concept');
  const i = siblings.findIndex((s) => s.id === item.id);
  if (i < 0) return null;
  const prev = siblings[i - 1];
  const next = siblings[i + 1];
  const step = (s?: ManifestItem) => s && { href: hrefForItem(s), title: s.title };
  return <PrevNext label="Concept navigation" prev={step(prev)} next={step(next)} list={{ href: listHref, title: `All ${listLabel} (${i + 1}/${siblings.length})` }} />;
}
