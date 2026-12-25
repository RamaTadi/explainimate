import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.activation-functions',
  title: 'Activation functions (sigmoid, tanh, ReLU)',
  assumes: 'layers of neurons; slope of a curve',
  chapters: [{ slug: 'bend-the-line', title: 'Bend the line', load: () => import('./chapters/01-bend-the-line') }],
});
