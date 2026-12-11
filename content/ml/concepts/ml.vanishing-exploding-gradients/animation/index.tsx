import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.vanishing-exploding-gradients',
  title: 'Vanishing and exploding gradients',
  assumes: 'backpropagation and activation functions (sigmoid, ReLU)',
  chapters: [{ slug: 'multiplied-layer-by-layer', title: 'Multiplied layer by layer', load: () => import('./chapters/01-multiplied-layer-by-layer') }],
});
