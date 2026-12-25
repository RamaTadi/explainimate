import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.dropout',
  title: 'Dropout',
  assumes: 'a multilayer neural network and the idea of overfitting',
  chapters: [{ slug: 'switch-off-at-random', title: 'Switch off at random', load: () => import('./chapters/01-switch-off-at-random') }],
});
