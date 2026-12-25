import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.model-parameters',
  title: 'A model, its parameters and "learning"',
  assumes: 'high-school algebra (a straight line); Python 3 with NumPy for the code',
  chapters: [{ slug: 'turning-the-knobs', title: 'Turning the knobs', load: () => import('./chapters/01-turning-the-knobs') }],
});
