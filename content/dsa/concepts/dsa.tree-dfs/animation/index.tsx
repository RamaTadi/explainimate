import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.tree-dfs',
  title: 'Preorder, inorder, postorder traversal',
  assumes: 'Python 3; binary tree nodes and recursion',
  chapters: [{ slug: 'before-between-after', title: 'Before, between, after', load: () => import('./chapters/01-before-between-after') }],
});
