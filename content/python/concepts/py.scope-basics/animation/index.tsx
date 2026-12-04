import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.scope-basics',
  title: 'Local and global scope, global keyword',
  assumes: 'Python 3',
  chapters: [{ slug: 'boxes-inside-boxes', title: 'Boxes inside boxes', load: () => import('./chapters/01-boxes-inside-boxes') }],
});
