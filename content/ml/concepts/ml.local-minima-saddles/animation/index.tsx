import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.local-minima-saddles',
  title: 'Local minima, saddle points and convexity',
  assumes: 'gradient descent and the idea of a slope',
  chapters: [{ slug: 'stuck-or-rolling', title: 'Stuck, rolling, or guaranteed', load: () => import('./chapters/01-stuck-or-rolling') }],
});
