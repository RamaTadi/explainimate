import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.logistic-regression',
  title: 'Logistic regression',
  assumes: 'linear regression and the dot product; Python 3 for the code',
  chapters: [{ slug: 'squash-the-score', title: 'Squash the score', load: () => import('./chapters/01-squash-the-score') }],
});
