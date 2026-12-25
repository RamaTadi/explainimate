import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.sort-lower-bound',
  title: 'Why comparison sorts cannot beat n log n',
  assumes: 'comparison sorts, logarithms, binary trees as a picture',
  chapters: [{ slug: 'decision-tree', title: 'The decision tree argument', load: () => import('./chapters/01-decision-tree') }],
});
