import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.tree-recursion-patterns',
  title: 'Height, size, symmetric, same-tree (return-value recursion)',
  assumes: 'Python 3; binary trees and tree DFS',
  chapters: [{ slug: 'ask-the-children', title: 'Ask the children', load: () => import('./chapters/01-ask-the-children') }],
});
