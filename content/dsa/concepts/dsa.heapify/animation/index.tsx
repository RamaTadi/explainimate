import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.heapify',
  title: 'Building a heap in O(n) and heap sort',
  assumes: 'Python 3; heapq module; sift down on an array heap',
  chapters: [{ slug: 'build-then-sort', title: 'Build a heap, then sort with it', load: () => import('./chapters/01-build-then-sort') }],
});
