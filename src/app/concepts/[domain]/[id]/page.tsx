import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ConceptPage } from '@/components/content/ConceptPage';
import { getDomain, getItem, manifest } from '@/lib/content/server';

export const dynamicParams = false;
export function generateStaticParams() {
  const p = manifest.items.filter((i) => i.kind === 'concept' && (i.section === 'concept' || i.section === 'dsa')).map((i) => ({ domain: i.domain, id: i.id }));
  return p.length ? p : [{ domain: 'python', id: '_' }];
}
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const it = getItem(id);
  return { title: it?.title, description: it?.summary };
}

export default async function Page({ params }: { params: Promise<{ domain: string; id: string }> }) {
  const { domain, id } = await params;
  const item = getItem(id);
  if (!item || item.kind !== 'concept' || item.domain !== domain) notFound();
  const d = getDomain(domain)!;
  return <ConceptPage item={item} crumbs={[{ href: '/concepts', label: 'Concepts' }, { href: `/concepts/${domain}`, label: d.title }]} />;
}
