import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.heap-top-k',
  title: 'Top-K with a heap of size K',
  assumes: 'Python 3; heapq module (a min-heap)',
  chapters: [{ slug: 'k-slot-min-heap', title: 'A K-slot min-heap', load: () => import('./chapters/01-k-slot-min-heap') }],
});
