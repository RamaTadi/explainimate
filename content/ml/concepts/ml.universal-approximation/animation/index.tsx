import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.universal-approximation',
  title: 'Why depth and nonlinearity help',
  assumes: 'neural network layers and the ReLU activation',
  chapters: [{ slug: 'one-bend-at-a-time', title: 'One bend at a time', load: () => import('./chapters/01-one-bend-at-a-time') }],
});
