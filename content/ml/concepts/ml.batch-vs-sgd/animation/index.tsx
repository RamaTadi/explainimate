import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.batch-vs-sgd',
  title: 'Batch, stochastic and mini-batch gradient descent',
  assumes: 'gradient descent on a loss with two weights',
  chapters: [{ slug: 'three-paths', title: 'Three paths to the bottom', load: () => import('./chapters/01-three-paths') }],
});
