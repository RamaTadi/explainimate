import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ConceptPage } from '@/components/content/ConceptPage';
import { ThinkNav } from '@/components/content/ThinkNav';
import { QuestionPage } from '@/components/content/QuestionPage';
import { getItem, manifest } from '@/lib/content/server';

export const dynamicParams = false;
export function generateStaticParams() {
  const p = manifest.items.filter((i) => i.section === 'thinking').map((i) => ({ id: i.id }));
  return p.length ? p : [{ id: '_' }];
}
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return { title: getItem(id)?.title };
}
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item = getItem(id);
  if (!item || item.section !== 'thinking') notFound();
  const crumbs = [{ href: '/think', label: 'Think like a candidate' }];
  return (
    <>
      {item.kind === 'concept' ? <ConceptPage item={item} crumbs={crumbs} /> : <QuestionPage item={item} crumbs={crumbs} />}
      <div style={{ marginTop: 24 }}>
        <ThinkNav id={item.id} />
      </div>
    </>
  );
}
