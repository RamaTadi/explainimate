import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.array-traversal-and-in-place',
  title: 'Traversal and in-place updates',
  assumes: 'arrays and O(1) indexing; Python lists and loops',
  chapters: [{ slug: 'walk-and-swap', title: 'Walk the array, swap in place', load: () => import('./chapters/01-walk-and-swap') }],
});
