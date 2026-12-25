import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.matrix-traversal',
  title: '2D arrays: row/column and diagonal traversal',
  assumes: 'arrays and indexing; Python 3 lists for the code',
  chapters: [{ slug: 'walk-the-grid', title: 'Walk the grid', load: () => import('./chapters/01-walk-the-grid') }],
});
