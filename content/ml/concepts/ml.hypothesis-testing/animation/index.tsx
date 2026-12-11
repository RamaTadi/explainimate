import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.hypothesis-testing',
  title: 'Hypothesis tests, p-values and power',
  assumes: 'mean, spread and the normal curve; probability as frequency',
  chapters: [{ slug: 'is-the-coin-fair', title: 'Is the coin fair?', load: () => import('./chapters/01-is-the-coin-fair') }],
});
