import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ItemList } from '@/components/content/ItemList';
import { DomainMeter } from '@/components/content/ItemState';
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
      <header className="stack">
        <nav className="breadcrumbs">
          <Link href="/concepts">Concepts</Link> /
        </nav>
        <div className="row" style={{ alignItems: 'center' }}>
          <span className="monogram">{domain.icon}</span>
          <h1 className="h1">{domain.title}</h1>
        </div>
        <p className="lede">{domain.description}</p>
        <div style={{ maxWidth: 420 }}>
          <DomainMeter domain={id} />
        </div>
        {domain.softTarget.questions > 0 && (
          <div className="row">
            <Link className="btn btn-sm" href={`/questions/${id}`}>
              {domain.title} interview questions →
            </Link>
          </div>
        )}
      </header>
      <ItemList items={items} hrefOf={(i) => `/concepts/${id}/${i.id}`} empty={`No ${domain.title} concepts yet — this domain is on the roadmap (target ~${domain.softTarget.concepts}).`} />
    </div>
  );
}
