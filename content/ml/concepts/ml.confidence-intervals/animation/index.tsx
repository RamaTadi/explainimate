import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.confidence-intervals',
  title: 'Confidence intervals and the bootstrap',
  assumes: 'mean and spread; bootstrap sampling from bagging',
  chapters: [{ slug: 'bootstrap-interval', title: 'A range, not a single number', load: () => import('./chapters/01-bootstrap-interval') }],
});
