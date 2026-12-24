import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ConceptSearch } from '@/components/content/ConceptSearch';
import { slim } from '@/components/content/slim';
import { DomainMeter } from '@/components/content/ItemState';
import { Sheet, Vista } from '@/components/Vista';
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
    <>
      <Vista foot={<div className="vista-meter"><DomainMeter domain={id} /></div>}>
        <nav className="breadcrumbs">
          <Link href="/concepts">Concepts</Link> /
        </nav>
        <div className="row" style={{ alignItems: 'center' }}>
          <span className="monogram">{domain.icon}</span>
          <h1 className="h1">{domain.title}</h1>
        </div>
        <p className="lede">{domain.description}</p>
      </Vista>
      <Sheet>
      <ConceptSearch items={items.map(slim)} empty={`No ${domain.title} concepts yet — this domain is on the roadmap (target ~${domain.softTarget.concepts}).`} />
      </Sheet>
    </>
  );
}
