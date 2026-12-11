import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.softmax-regression',
  title: 'Softmax, multi-class outputs and matching loss',
  assumes: 'logistic regression and log loss; Python 3 for the code',
  chapters: [{ slug: 'scores-to-shares', title: 'From scores to shares', load: () => import('./chapters/01-scores-to-shares') }],
});
