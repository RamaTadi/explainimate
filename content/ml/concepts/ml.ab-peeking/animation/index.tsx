import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.ab-peeking',
  title: 'Peeking and early stopping in experiments',
  assumes: 'A/B tests, p-values and sample size',
  chapters: [{ slug: 'daily-p-values', title: 'Checking the p-value every day', load: () => import('./chapters/01-daily-p-values') }],
});
