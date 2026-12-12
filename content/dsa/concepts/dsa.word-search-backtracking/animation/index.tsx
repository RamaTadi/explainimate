import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.word-search-backtracking',
  title: 'Word search on a grid (backtracking)',
  assumes: 'Python 3; backtracking and grids as graphs',
  chapters: [{ slug: 'mark-and-unmark', title: 'Mark on the way in, unmark on the way out', load: () => import('./chapters/01-mark-and-unmark') }],
});
