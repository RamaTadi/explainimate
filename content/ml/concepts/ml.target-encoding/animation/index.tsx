import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.target-encoding',
  title: 'Target encoding and its leakage risk',
  assumes: 'one-hot encoding; data leakage; splitting data into folds',
  chapters: [{ slug: 'average-without-peeking', title: 'Average without peeking', load: () => import('./chapters/01-average-without-peeking') }],
});
