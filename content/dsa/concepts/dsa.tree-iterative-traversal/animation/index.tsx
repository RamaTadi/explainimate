import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.tree-iterative-traversal',
  title: 'Iterative tree traversal with a stack',
  assumes: 'Python 3; recursive inorder traversal and a list used as a stack',
  chapters: [{ slug: 'your-own-stack', title: 'Your own stack', load: () => import('./chapters/01-your-own-stack') }],
});
