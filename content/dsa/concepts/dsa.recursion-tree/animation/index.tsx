import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.recursion-tree',
  title: 'Recursion tree: seeing repeated work',
  assumes: 'Python 3; recursion',
  chapters: [{ slug: 'the-fib-tree', title: 'The fib(5) tree', load: () => import('./chapters/01-the-fib-tree') }],
});
