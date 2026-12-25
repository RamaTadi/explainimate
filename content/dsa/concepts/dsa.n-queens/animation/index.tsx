import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.n-queens',
  title: 'N-Queens',
  assumes: 'Python 3; backtracking with pruning',
  chapters: [{ slug: 'row-by-row', title: 'Row by row, skip attacked squares', load: () => import('./chapters/01-row-by-row') }],
});
