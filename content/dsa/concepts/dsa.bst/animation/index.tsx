import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.bst',
  title: 'Binary search tree: ordering property, search, insert',
  assumes: 'Python 3; binary trees and binary search',
  chapters: [{ slug: 'left-if-smaller', title: 'Left if smaller', load: () => import('./chapters/01-left-if-smaller') }],
});
