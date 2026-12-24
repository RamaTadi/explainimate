import type { Metadata } from 'next';
import { DomainGrid } from '@/components/content/DomainGrid';
import { SceneSlot } from '@/scene/SceneCanvas';
import { domainsFor } from '@/lib/content/server';

export const metadata: Metadata = { title: 'Concepts' };
export default function ConceptsIndex() {
  return (
    <div className="stack-lg">
      <header className="page-head">
        <SceneSlot kind="concepts" />
        <p className="eyebrow">Concepts</p>
        <h1 className="h1">Learn the ideas, deeply</h1>
        <p className="lede">Each concept: a precise explanation, then a chaptered visual lesson that shows the machinery moving, then recall.</p>
      </header>
      <DomainGrid domains={domainsFor('domains')} base="/concepts" kind="concepts" />
    </div>
  );
}
