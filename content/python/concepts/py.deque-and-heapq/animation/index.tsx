import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.deque-and-heapq',
  title: 'deque and heapq',
  assumes: 'Python 3',
  chapters: [{ slug: 'both-ends-and-smallest-first', title: 'Both ends, and smallest first', load: () => import('./chapters/01-both-ends-and-smallest-first') }],
});
