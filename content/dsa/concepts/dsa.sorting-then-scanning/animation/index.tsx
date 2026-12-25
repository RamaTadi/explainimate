import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.sorting-then-scanning',
  title: '"Sort first, then scan" as a technique',
  assumes: 'comparison sorting is O(n log n); Python lists and sorted()',
  chapters: [{ slug: 'neighbours-after-sorting', title: 'Equal values become neighbours', load: () => import('./chapters/01-neighbours-after-sorting') }],
});
