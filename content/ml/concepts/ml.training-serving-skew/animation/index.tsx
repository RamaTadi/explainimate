import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.training-serving-skew',
  title: 'Training-serving skew',
  assumes: 'a deployed ML model',
  chapters: [{ slug: 'two-code-paths', title: 'Same feature, two code paths', load: () => import('./chapters/01-two-code-paths') }],
});
