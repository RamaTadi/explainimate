import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.dp-stock-state-machine',
  title: 'State-machine DP (buy and sell stock)',
  assumes: 'Python 3; defining a DP state and transition',
  chapters: [{ slug: 'hold-sold-rest', title: 'Hold, sold, rest', load: () => import('./chapters/01-hold-sold-rest') }],
});
