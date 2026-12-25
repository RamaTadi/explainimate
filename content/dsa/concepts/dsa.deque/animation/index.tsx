import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.deque',
  title: 'Deque (double-ended queue)',
  assumes: 'Python 3; what a queue is',
  chapters: [{ slug: 'both-ends', title: 'Both ends', load: () => import('./chapters/01-both-ends') }],
});
