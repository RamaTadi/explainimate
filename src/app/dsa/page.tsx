import type { Metadata } from 'next';
import { ItemList } from '@/components/content/ItemList';
import { hrefForItem } from '@/components/content/shared';
import { manifest } from '@/lib/content/server';

export const metadata: Metadata = { title: 'DSA' };
export default function DsaIndex() {
  const items = manifest.items.filter((i) => i.section === 'dsa' && i.status === 'active');
  const patterns = items.filter((i) => i.conceptKind === 'pattern' || i.kind !== 'concept');
  const problems = items.filter((i) => i.conceptKind === 'problem');
  const other = items.filter((i) => i.kind === 'concept' && i.conceptKind === 'concept');
  return (
    <div className="stack-lg">
      <header>
        <p className="eyebrow">Data structures &amp; algorithms</p>
        <h1 className="h1">Patterns, then problems</h1>
        <p className="lede">Every algorithm is stepped through on real data — visible pointers, the invariant that makes it correct, and the complexity, earned not memorized.</p>
      </header>
      <section className="stack">
        <h2 className="h3">Patterns</h2>
        <ItemList items={[...patterns, ...other]} hrefOf={hrefForItem} empty="The first DSA patterns (two pointers, sliding window, binary search on the answer…) are next on the roadmap." />
      </section>
      <section className="stack">
        <h2 className="h3">Problems</h2>
        <ItemList items={problems} hrefOf={hrefForItem} empty="Problems arrive with their patterns." />
      </section>
    </div>
  );
}
