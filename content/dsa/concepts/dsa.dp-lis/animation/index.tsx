import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.dp-lis',
  title: 'Longest increasing subsequence',
  assumes: 'Python 3; 1D DP (state and transition); Big-O notation',
  chapters: [{ slug: 'ending-here', title: 'Ending here', load: () => import('./chapters/01-ending-here') }],
});
