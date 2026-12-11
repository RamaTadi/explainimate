import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.adaboost',
  title: 'AdaBoost',
  assumes: 'boosting: models trained in sequence, each fixing the last',
  chapters: [{ slug: 'heavier-mistakes', title: 'Mistakes get heavier', load: () => import('./chapters/01-heavier-mistakes') }],
});
