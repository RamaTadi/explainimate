import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.binary-search',
  title: 'Binary search: halve the range',
  assumes: 'Python 3; arrays and linear search',
  chapters: [{ slug: 'halve-the-range', title: 'Halve the range', load: () => import('./chapters/01-halve-the-range') }],
});
