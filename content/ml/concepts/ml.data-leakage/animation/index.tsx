import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.data-leakage',
  title: 'Data leakage',
  assumes: 'train and test sets; scaling a feature with its mean and standard deviation',
  chapters: [{ slug: 'seal-the-test-set', title: 'Seal the test set', load: () => import('./chapters/01-seal-the-test-set') }],
});
