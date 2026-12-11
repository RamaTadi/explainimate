import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.parametric-vs-nonparametric',
  title: 'Parametric vs non-parametric models',
  assumes: 'linear regression; k-nearest neighbours',
  chapters: [{ slug: 'fixed-knobs-vs-growing-memory', title: 'Fixed knobs vs growing memory', load: () => import('./chapters/01-fixed-knobs-vs-growing-memory') }],
});
