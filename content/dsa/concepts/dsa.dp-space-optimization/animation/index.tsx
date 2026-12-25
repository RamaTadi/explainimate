import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.dp-space-optimization',
  title: 'Rolling variables instead of full tables',
  assumes: 'Python 3; 1D DP (state and transition); Big-O notation',
  chapters: [{ slug: 'two-rolling-variables', title: 'Two rolling variables', load: () => import('./chapters/01-two-rolling-variables') }],
});
