import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.quick-sort',
  title: 'Quick sort and partitioning',
  assumes: 'divide and conquer, recursion; Python lists',
  chapters: [{ slug: 'pivot-and-partition', title: 'Pick a pivot, partition, recurse', load: () => import('./chapters/01-pivot-and-partition') }],
});
