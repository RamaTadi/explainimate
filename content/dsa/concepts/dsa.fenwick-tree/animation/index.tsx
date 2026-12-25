import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.fenwick-tree',
  title: 'Fenwick tree (binary indexed tree)',
  assumes: 'Python 3; prefix sums and binary numbers',
  chapters: [{ slug: 'jump-by-the-lowest-bit', title: 'Jump by the lowest bit', load: () => import('./chapters/01-jump-by-the-lowest-bit') }],
});
