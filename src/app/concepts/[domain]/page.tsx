import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ConceptSearch } from '@/components/content/ConceptSearch';
import { slim } from '@/components/content/slim';
import { DomainMeter } from '@/components/content/ItemState';
import { PageHeader } from '@/components/PageHeader';
import { domainsFor, getDomain, itemsOf } from '@/lib/content/server';

export const dynamicParams = false;
export function generateStaticParams() {
  return domainsFor('domains').map((d) => ({ domain: d.id }));
}
export async function generateMetadata({ params }: { params: Promise<{ domain: string }> }): Promise<Metadata> {
  const { domain } = await params;
  return { title: `${getDomain(domain)?.title ?? 'Domain'} concepts` };
}

export default async function DomainConcepts({ params }: { params: Promise<{ domain: string }> }) {
  const { domain: id } = await params;
  const domain = getDomain(id);
  if (!domain || domain.section !== 'domains') notFound();
  const items = itemsOf(id, 'concept');
  return (
    <div className="stack-lg">
      <PageHeader back={{ href: '/concepts', label: 'Concepts' }} icon={domain.icon} title={domain.title} lede={domain.description}>
        <DomainMeter domain={id} />
      </PageHeader>
      <ConceptSearch items={items.map(slim)} empty={`No ${domain.title} concepts yet — this domain is on the roadmap (target ~${domain.softTarget.concepts}).`} />
    </div>
  );
}
