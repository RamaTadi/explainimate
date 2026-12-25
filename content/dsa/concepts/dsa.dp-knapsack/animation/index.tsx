import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.dp-knapsack',
  title: '0/1 knapsack',
  assumes: 'Python 3; 1D DP (state and transition); Big-O notation',
  chapters: [{ slug: 'take-or-skip', title: 'Take or skip', load: () => import('./chapters/01-take-or-skip') }],
});
