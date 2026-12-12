import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.fenwick-segment-intro',
  title: 'Why prefix sums are not enough: range query structures',
  assumes: 'Prefix sums; Big-O notation, including O(log n)',
  chapters: [{ slug: 'when-values-change', title: 'When values change', load: () => import('./chapters/01-when-values-change') }],
});
