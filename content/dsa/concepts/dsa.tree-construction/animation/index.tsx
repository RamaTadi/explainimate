import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.tree-construction',
  title: 'Building a tree from traversals; serialising',
  assumes: 'Python 3; preorder and inorder traversal',
  chapters: [{ slug: 'root-first-then-split', title: 'Root first, then split', load: () => import('./chapters/01-root-first-then-split') }],
});
