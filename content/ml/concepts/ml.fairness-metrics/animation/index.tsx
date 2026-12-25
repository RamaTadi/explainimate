import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.fairness-metrics',
  title: 'Fairness metrics: parity and equalized odds',
  assumes: 'the confusion matrix; true and false positive rates',
  chapters: [{ slug: 'three-ways-to-be-fair', title: 'Three ways to be fair', load: () => import('./chapters/01-three-ways-to-be-fair') }],
});
