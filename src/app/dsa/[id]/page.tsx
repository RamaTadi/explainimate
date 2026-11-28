import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ConceptPage } from '@/components/content/ConceptPage';
import { QuestionPage } from '@/components/content/QuestionPage';
import { getItem, manifest } from '@/lib/content/server';

export const dynamicParams = false;
export function generateStaticParams() {
  const ids = manifest.items.filter((i) => i.section === 'dsa').map((i) => ({ id: i.id }));
  // Next requires at least one param for a static dynamic route; '_' renders 404.
  return ids.length ? ids : [{ id: '_' }];
}
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return { title: getItem(id)?.title ?? 'DSA' };
}
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item = getItem(id);
  if (!item || item.section !== 'dsa') notFound();
  const crumbs = [{ href: '/dsa', label: 'DSA' }];
  return item.kind === 'concept' ? <ConceptPage item={item} crumbs={crumbs} /> : <QuestionPage item={item} crumbs={crumbs} />;
}
