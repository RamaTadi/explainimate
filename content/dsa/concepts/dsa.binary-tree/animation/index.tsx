import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.binary-tree',
  title: 'Binary tree and node structure',
  assumes: 'Python 3; tree words such as root, leaf and level',
  chapters: [{ slug: 'at-most-two-children', title: 'At most two children', load: () => import('./chapters/01-at-most-two-children') }],
});
