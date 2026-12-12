import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.union-find',
  title: 'Union-find (disjoint set)',
  assumes: 'Python 3; arrays (lists) and connected components',
  chapters: [{ slug: 'parent-pointers', title: 'Groups as parent-pointer trees', load: () => import('./chapters/01-parent-pointers') }],
});
