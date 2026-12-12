import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.three-sum-pattern',
  title: 'Fix one, two-pointer the rest (3Sum)',
  assumes: 'two pointers on a sorted array; sorting first; Python lists',
  chapters: [{ slug: 'fix-and-scan', title: 'Fix one, scan the rest', load: () => import('./chapters/01-fix-and-scan') }],
});
