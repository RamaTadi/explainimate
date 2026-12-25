import type { Metadata } from 'next';
import { DomainGrid } from '@/components/content/DomainGrid';
import { PageHeader } from '@/components/PageHeader';
import { domainsFor } from '@/lib/content/server';

export const metadata: Metadata = { title: 'Questions' };
export default function QuestionsIndex() {
  return (
    <div className="stack-lg">
      <PageHeader eyebrow="Questions" title="Interview questions" lede="Attempt first, then compare with a model answer." />
      <DomainGrid domains={domainsFor('domains').filter((d) => d.softTarget.questions > 0)} base="/questions" kind="questions" />
    </div>
  );
}
