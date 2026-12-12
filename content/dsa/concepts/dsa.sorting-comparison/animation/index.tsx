import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.sorting-comparison',
  title: 'Comparing sorts: stability, in-place, complexity',
  assumes: 'bubble, selection, insertion, merge and quick sort',
  chapters: [{ slug: 'pick-the-right-sort', title: 'Pick the right sort', load: () => import('./chapters/01-pick-the-right-sort') }],
});
