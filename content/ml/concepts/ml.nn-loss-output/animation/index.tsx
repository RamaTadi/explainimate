import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.nn-loss-output',
  title: 'Output layers and losses',
  assumes: 'a multilayer neural network, sigmoid, softmax and log loss',
  chapters: [{ slug: 'swap-the-head', title: 'Swap the head, keep the body', load: () => import('./chapters/01-swap-the-head') }],
});
