import type { Metadata } from 'next';
import { DomainGrid } from '@/components/content/DomainGrid';
import { domainsFor } from '@/lib/content/server';

export const metadata: Metadata = { title: 'Questions' };
export default function QuestionsIndex() {
  return (
    <div className="stack-lg">
      <header>
        <p className="eyebrow">Questions</p>
        <h1 className="h1">Conceptual interview questions</h1>
        <p className="lede">Attempt first, then compare with a model answer, what a strong answer covers, and the wrong answers interviewers hear every day.</p>
      </header>
      <DomainGrid domains={domainsFor('domains').filter((d) => d.softTarget.questions > 0)} base="/questions" kind="questions" />
    </div>
  );
}
