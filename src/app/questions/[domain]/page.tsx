import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ItemList } from '@/components/content/ItemList';
import { domainsFor, getDomain, itemsOf } from '@/lib/content/server';

export const dynamicParams = false;
export function generateStaticParams() {
  return domainsFor('domains').map((d) => ({ domain: d.id }));
}
export async function generateMetadata({ params }: { params: Promise<{ domain: string }> }): Promise<Metadata> {
  const { domain } = await params;
  return { title: `${getDomain(domain)?.title ?? 'Domain'} questions` };
}
export default async function DomainQuestions({ params }: { params: Promise<{ domain: string }> }) {
  const { domain: id } = await params;
  const domain = getDomain(id);
  if (!domain || domain.section !== 'domains') notFound();
  return (
    <div className="stack-lg">
      <header className="stack">
        <nav className="breadcrumbs">
          <Link href="/questions">Questions</Link> /
        </nav>
        <div className="row" style={{ alignItems: 'center' }}>
          <span className="monogram">{domain.icon}</span>
          <h1 className="h1">{domain.title} questions</h1>
        </div>
        <div className="row">
          <Link className="btn btn-sm" href={`/concepts/${id}`}>
            {domain.title} concepts →
          </Link>
        </div>
      </header>
      <ItemList items={itemsOf(id, 'question')} hrefOf={(i) => `/questions/${id}/${i.id}`} empty={`No ${domain.title} questions yet (target ~${domain.softTarget.questions}).`} />
    </div>
  );
}
