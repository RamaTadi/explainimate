import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.hyperparameters',
  title: 'Parameters vs hyperparameters',
  assumes: 'Python 3 with scikit-learn for the code',
  chapters: [{ slug: 'knobs-outside-dials-inside', title: 'Knobs outside, dials inside', load: () => import('./chapters/01-knobs-outside-dials-inside') }],
});
