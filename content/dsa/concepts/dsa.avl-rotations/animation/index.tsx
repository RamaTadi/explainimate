import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.avl-rotations',
  title: 'AVL rotations',
  assumes: 'Python 3; binary search trees and why balance matters',
  chapters: [{ slug: 'rotate-to-rebalance', title: 'Rotate to rebalance', load: () => import('./chapters/01-rotate-to-rebalance') }],
});
