import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.feature-selection',
  title: 'Feature selection: filter, wrapper, embedded',
  assumes: 'correlation as "how strongly two columns move together"; L1 regularization',
  chapters: [{ slug: 'three-ways-to-drop-columns', title: 'Three ways to drop columns', load: () => import('./chapters/01-three-ways-to-drop-columns') }],
});
