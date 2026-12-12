import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.dp-coin-change',
  title: 'Unbounded choices: coin change',
  assumes: 'Python 3; 0/1 knapsack; greedy algorithms',
  chapters: [{ slug: 'last-coin', title: 'Which coin was last?', load: () => import('./chapters/01-last-coin') }],
});
