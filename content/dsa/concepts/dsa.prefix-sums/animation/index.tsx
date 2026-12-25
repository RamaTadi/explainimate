import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.prefix-sums',
  title: 'Prefix sums and range queries',
  assumes: 'Python 3; arrays and loops; Big-O notation',
  chapters: [{ slug: 'one-subtraction', title: 'Any range in one subtraction', load: () => import('./chapters/01-one-subtraction') }],
});
