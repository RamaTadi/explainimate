import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.bst-delete',
  title: 'BST deletion (three cases)',
  assumes: 'Python 3; binary search tree search and insert',
  chapters: [{ slug: 'three-cases', title: 'Three cases', load: () => import('./chapters/01-three-cases') }],
});
