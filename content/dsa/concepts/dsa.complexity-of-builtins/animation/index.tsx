import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.complexity-of-builtins',
  title: 'Complexity cheat-sheet of built-in structures',
  assumes: 'Python 3; Big-O, dynamic arrays, hash maps and heaps',
  chapters: [{ slug: 'cost-table', title: 'The cost table', load: () => import('./chapters/01-cost-table') }],
});
