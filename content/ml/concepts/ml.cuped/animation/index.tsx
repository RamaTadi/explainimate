import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.cuped',
  title: 'Variance reduction (CUPED)',
  assumes: 'A/B tests, confidence intervals and sample size',
  chapters: [{ slug: 'subtract-the-predictable', title: 'Subtract what you could predict', load: () => import('./chapters/01-subtract-the-predictable') }],
});
