import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.two-d-prefix-sums',
  title: '2D prefix sums',
  assumes: 'Python 3; 1D prefix sums; 2D arrays; Big-O notation',
  chapters: [{ slug: 'four-lookups', title: 'Four lookups', load: () => import('./chapters/01-four-lookups') }],
});
