import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.perceptron-xor',
  title: 'Perceptron and why one neuron is not enough (XOR)',
  assumes: 'the artificial neuron (weighted sum + activation)',
  chapters: [{ slug: 'one-line-is-not-enough', title: 'One line is not enough', load: () => import('./chapters/01-one-line-is-not-enough') }],
});
