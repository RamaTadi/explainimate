import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.calibration',
  title: 'Probability calibration',
  assumes: 'predicted probabilities, log loss and ROC AUC',
  chapters: [{ slug: 'does-0-8-mean-80', title: 'Does 0.8 mean 80%?', load: () => import('./chapters/01-does-0-8-mean-80') }],
});
