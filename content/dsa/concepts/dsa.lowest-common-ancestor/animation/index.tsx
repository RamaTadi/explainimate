import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.lowest-common-ancestor',
  title: 'Lowest common ancestor',
  assumes: 'Python 3; binary tree nodes with left and right; recursion',
  chapters: [{ slug: 'where-paths-meet', title: 'Where the paths meet', load: () => import('./chapters/01-where-paths-meet') }],
});
