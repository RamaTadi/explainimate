import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.boosting',
  title: 'Boosting (sequential weak learners, AdaBoost idea)',
  assumes: 'why ensembles work',
  chapters: [{ slug: 'focus-on-mistakes', title: 'Each round fixes the last one\'s mistakes', load: () => import('./chapters/01-focus-on-mistakes') }],
});
