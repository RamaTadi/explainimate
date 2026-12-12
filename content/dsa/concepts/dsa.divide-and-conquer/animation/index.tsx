import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.divide-and-conquer',
  title: 'Divide and conquer',
  assumes: 'Python 3; recursion and recursion trees',
  chapters: [{ slug: 'split-solve-combine', title: 'Split, solve, combine', load: () => import('./chapters/01-split-solve-combine') }],
});
