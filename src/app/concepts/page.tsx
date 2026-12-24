import type { Metadata } from 'next';
import { DomainGrid } from '@/components/content/DomainGrid';
import { SceneSlot } from '@/scene/SceneCanvas';
import { ConceptSearch } from '@/components/content/ConceptSearch';
import { slim } from '@/components/content/slim';
import { domainsFor, manifest } from '@/lib/content/server';

export const metadata: Metadata = { title: 'Concepts' };
export default function ConceptsIndex() {
  const domains = domainsFor('domains');
  const ids = new Set(domains.map((d) => d.id));
  const items = manifest.items.filter((i) => i.kind === 'concept' && i.status === 'active' && ids.has(i.domain)).map(slim);
  const titles = Object.fromEntries(domains.map((d) => [d.id, d.title]));
  return (
    <div className="stack-lg">
      <header className="page-head">
        <SceneSlot kind="concepts" />
        <p className="eyebrow">Concepts</p>
        <h1 className="h1">Learn the ideas, deeply</h1>
        <p className="lede">Each concept: a precise explanation, then a chaptered visual lesson that shows the machinery moving, then recall.</p>
      </header>
      <ConceptSearch items={items} global domainTitles={titles} empty="No concepts yet.">
        <DomainGrid domains={domains} base="/concepts" kind="concepts" />
      </ConceptSearch>
    </div>
  );
}
