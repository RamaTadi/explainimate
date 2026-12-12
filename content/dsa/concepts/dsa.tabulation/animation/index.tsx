import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.tabulation',
  title: 'Tabulation: bottom-up table filling',
  assumes: 'Python 3; recursion; memoization; Big-O notation',
  chapters: [{ slug: 'fill-from-the-bottom', title: 'Fill from the bottom', load: () => import('./chapters/01-fill-from-the-bottom') }],
});
