import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.gradient-clipping',
  title: 'Gradient clipping',
  assumes: 'backpropagation and exploding gradients',
  chapters: [{ slug: 'cap-the-length', title: 'Cap the length', load: () => import('./chapters/01-cap-the-length') }],
});
