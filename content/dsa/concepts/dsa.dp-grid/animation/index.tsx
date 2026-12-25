import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.dp-grid',
  title: 'Grid DP (unique paths, min path sum)',
  assumes: 'Python 3; 1D DP (state and transition); 2D arrays',
  chapters: [{ slug: 'top-or-left', title: 'From the top or the left', load: () => import('./chapters/01-top-or-left') }],
});
