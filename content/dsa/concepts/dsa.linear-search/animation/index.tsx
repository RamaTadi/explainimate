import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.linear-search',
  title: 'Linear search',
  assumes: 'Python 3; arrays and loops',
  chapters: [{ slug: 'one-cell-at-a-time', title: 'One cell at a time', load: () => import('./chapters/01-one-cell-at-a-time') }],
});
