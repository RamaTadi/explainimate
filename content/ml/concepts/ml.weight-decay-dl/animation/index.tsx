import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.weight-decay-dl',
  title: 'Weight decay and data augmentation for deep nets',
  assumes: 'L2 regularization and dropout',
  chapters: [{ slug: 'shrink-and-vary', title: 'Shrink the weights, vary the data', load: () => import('./chapters/01-shrink-and-vary') }],
});
