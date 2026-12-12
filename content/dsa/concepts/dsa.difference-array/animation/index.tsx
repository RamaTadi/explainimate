import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.difference-array',
  title: 'Difference array for range updates',
  assumes: 'Python 3; prefix sums; Big-O notation',
  chapters: [{ slug: 'mark-the-edges', title: 'Mark the edges, sum at the end', load: () => import('./chapters/01-mark-the-edges') }],
});
