import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.bagging',
  title: 'Bagging, bootstrap sampling and out-of-bag error',
  assumes: 'why ensembles work',
  chapters: [{ slug: 'resample-and-vote', title: 'Resample, train, vote', load: () => import('./chapters/01-resample-and-vote') }],
});
