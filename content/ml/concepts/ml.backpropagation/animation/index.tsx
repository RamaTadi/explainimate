import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.backpropagation',
  title: 'Backpropagation',
  assumes: 'a small neural network trained by gradient descent; high-school algebra',
  chapters: [{ slug: 'error-flows-back', title: 'The error flows back', load: () => import('./chapters/01-error-flows-back') }],
});
