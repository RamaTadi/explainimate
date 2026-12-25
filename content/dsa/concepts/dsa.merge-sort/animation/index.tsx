import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.merge-sort',
  title: 'Merge sort',
  assumes: 'divide and conquer, recursion; Python lists',
  chapters: [{ slug: 'split-and-merge', title: 'Split down, merge back up', load: () => import('./chapters/01-split-and-merge') }],
});
