import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.atomic-operations-and-cas',
  title: 'Atomic operations and compare-and-swap',
  assumes: 'threads on a modern multi-core CPU; code is pseudocode',
  chapters: [{ slug: 'cas-retry', title: 'Compare, swap, retry', load: () => import('./chapters/01-cas-retry') }],
});
