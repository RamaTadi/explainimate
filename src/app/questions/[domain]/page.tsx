import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PageHeader } from '@/components/PageHeader';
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
      <PageHeader back={{ href: '/questions', label: 'Questions' }} icon={domain.icon} title={`${domain.title} questions`}>
        <Link className="btn btn-sm" href={`/concepts/${id}`}>
          {domain.title} concepts →
        </Link>
      </PageHeader>
      <ItemList items={itemsOf(id, 'question')} hrefOf={(i) => `/questions/${id}/${i.id}`} empty={`No ${domain.title} questions yet (target ~${domain.softTarget.questions}).`} />
    </div>
  );
}
