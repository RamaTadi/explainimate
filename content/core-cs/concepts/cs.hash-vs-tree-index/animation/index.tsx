import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.hash-vs-tree-index',
  title: 'Hash index vs tree index',
  assumes: 'database indexes',
  chapters: [{ slug: 'one-hop-or-a-range', title: 'One hop, or a range', load: () => import('./chapters/01-one-hop-or-a-range') }],
});
