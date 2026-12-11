import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.imbalanced-data',
  title: 'Imbalanced classes: weights, resampling, SMOTE',
  assumes: 'precision and recall',
  chapters: [{ slug: 'weights-tilt-the-loss', title: 'Weights tilt the loss', load: () => import('./chapters/01-weights-tilt-the-loss') }],
});
