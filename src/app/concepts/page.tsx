import type { Metadata } from 'next';
import { DomainGrid } from '@/components/content/DomainGrid';
import { PageHeader } from '@/components/PageHeader';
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
      <PageHeader eyebrow="Concepts" title="Learn the ideas, deeply" lede="Explanation, animated lesson, then recall." />
      <ConceptSearch items={items} global domainTitles={titles} empty="No concepts yet.">
        <DomainGrid domains={domains} base="/concepts" kind="concepts" />
      </ConceptSearch>
    </div>
  );
}
