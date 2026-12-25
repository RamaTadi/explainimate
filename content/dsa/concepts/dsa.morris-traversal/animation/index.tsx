import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.morris-traversal',
  title: 'Morris traversal: O(1)-space inorder',
  assumes: 'Python 3; inorder traversal with an explicit stack',
  chapters: [{ slug: 'threads-instead-of-a-stack', title: 'Threads instead of a stack', load: () => import('./chapters/01-threads-instead-of-a-stack') }],
});
