import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.training-loop',
  title: 'The training loop: epoch, batch, iteration',
  assumes: 'a neural network trained with backpropagation and mini-batch gradient descent',
  chapters: [{ slug: 'round-and-round', title: 'Round and round the loop', load: () => import('./chapters/01-round-and-round') }],
});
