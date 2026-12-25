import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.bitmask-subsets',
  title: 'Subsets with bitmasks',
  assumes: 'Python 3; binary numbers and bitwise AND and shift',
  chapters: [{ slug: 'count-the-masks', title: 'Count from 0 to 2ⁿ - 1', load: () => import('./chapters/01-count-the-masks') }],
});
