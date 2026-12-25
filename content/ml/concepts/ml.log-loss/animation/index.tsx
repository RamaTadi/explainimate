import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.log-loss',
  title: 'Log loss (cross-entropy)',
  assumes: 'logistic regression and natural logs at a calculator level; Python 3 for the code',
  chapters: [{ slug: 'cost-of-confidence', title: 'The cost of confidence', load: () => import('./chapters/01-cost-of-confidence') }],
});
