import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { QuestionPage } from '@/components/content/QuestionPage';
import { getDomain, getItem, manifest } from '@/lib/content/server';

export const dynamicParams = false;
export function generateStaticParams() {
  const p = manifest.items.filter((i) => i.kind === 'question' && i.section === 'question').map((i) => ({ domain: i.domain, id: i.id }));
  return p.length ? p : [{ domain: 'python', id: '_' }];
}
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return { title: getItem(id)?.title };
}
export default async function Page({ params }: { params: Promise<{ domain: string; id: string }> }) {
  const { domain, id } = await params;
  const item = getItem(id);
  if (!item || item.kind !== 'question' || item.domain !== domain) notFound();
  return <QuestionPage item={item} crumbs={[{ href: '/questions', label: 'Questions' }, { href: `/questions/${domain}`, label: getDomain(domain)!.title }]} />;
}
