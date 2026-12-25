import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.skip-list',
  title: 'Skip lists: linked lists with express lanes',
  assumes: 'sorted linked lists, binary search; Python classes',
  chapters: [{ slug: 'express-lanes', title: 'Run along the top, drop down on overshoot', load: () => import('./chapters/01-express-lanes') }],
});
