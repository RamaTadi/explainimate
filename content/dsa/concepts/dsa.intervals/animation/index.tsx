import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.intervals',
  title: 'Merging and overlapping intervals',
  assumes: 'Python 3; sorting then scanning; Big-O notation',
  chapters: [{ slug: 'sort-then-stretch', title: 'Sort, then stretch or start new', load: () => import('./chapters/01-sort-then-stretch') }],
});
