import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.two-heaps-median',
  title: 'Two heaps: running median',
  assumes: 'Python 3; heaps and heapq',
  chapters: [{ slug: 'two-halves', title: 'Two halves, median on top', load: () => import('./chapters/01-two-halves') }],
});
