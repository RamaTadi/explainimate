import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.tuple-immutability-gotcha',
  title: 'Tuples hold mutable items; += on a tuple item',
  assumes: 'Python 3',
  chapters: [{ slug: 'fixed-arrows', title: 'Fixed arrows, changing list', load: () => import('./chapters/01-fixed-arrows') }],
});
