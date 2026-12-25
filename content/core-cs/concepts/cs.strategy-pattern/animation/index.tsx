import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.strategy-pattern',
  title: 'Strategy',
  assumes: 'Python 3 classes and functions',
  chapters: [{ slug: 'swap-the-algorithm', title: 'Swap the algorithm', load: () => import('./chapters/01-swap-the-algorithm') }],
});
