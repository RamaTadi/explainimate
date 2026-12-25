import { manifest } from '@/lib/content/server';
import { THINK_TYPE_ORDER } from '@/lib/think-order';
import { PrevNext } from './shared';

/** Previous / next question in the same order as the Think index page. */
export function ThinkNav({ id }: { id: string }) {
  const active = manifest.items.filter((i) => i.section === 'thinking' && i.status === 'active');
  const siblings = THINK_TYPE_ORDER.flatMap((t) => active.filter((i) => i.thinkingType === t));
  const i = siblings.findIndex((s) => s.id === id);
  if (i < 0) return null;
  const prev = siblings[i - 1];
  const next = siblings[i + 1];
  const step = (s?: (typeof siblings)[number]) => s && { href: `/think/${s.id}`, title: s.title };
  return <PrevNext label="Question navigation" prev={step(prev)} next={step(next)} list={{ href: '/think', title: `All questions (${i + 1}/${siblings.length})` }} />;
}
