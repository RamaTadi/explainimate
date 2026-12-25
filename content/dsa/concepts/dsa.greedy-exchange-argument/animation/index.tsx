import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.greedy-exchange-argument',
  title: 'Proving greedy works: the exchange argument',
  assumes: 'Python 3; greedy interval scheduling',
  chapters: [{ slug: 'swap-toward-greedy', title: 'Swap the best answer toward greedy', load: () => import('./chapters/01-swap-toward-greedy') }],
});
