import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.insertion-sort',
  title: 'Insertion sort',
  assumes: 'arrays, in-place updates; Python lists and loops',
  chapters: [{ slug: 'slide-into-place', title: 'Slide each card into place', load: () => import('./chapters/01-slide-into-place') }],
});
