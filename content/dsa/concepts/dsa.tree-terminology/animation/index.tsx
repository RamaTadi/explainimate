import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.tree-terminology',
  title: 'Trees: root, leaf, height, depth, level',
  assumes: 'Python 3; nodes and pointers from linked lists',
  chapters: [{ slug: 'name-the-parts', title: 'Name the parts', load: () => import('./chapters/01-name-the-parts') }],
});
