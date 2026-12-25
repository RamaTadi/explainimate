import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.tree-path-problems',
  title: 'Path sums and diameter (pass values up)',
  assumes: 'Python 3; return-value recursion on binary trees',
  chapters: [{ slug: 'bend-here-or-go-up', title: 'Bend here or go up', load: () => import('./chapters/01-bend-here-or-go-up') }],
});
