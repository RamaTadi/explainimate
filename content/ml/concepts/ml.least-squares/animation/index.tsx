import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.least-squares',
  title: 'Least squares: fitting by minimizing squared error',
  assumes: 'high-school algebra (a straight line); Python 3 with NumPy for the code',
  chapters: [{ slug: 'bottom-of-the-bowl', title: 'The bottom of the bowl', load: () => import('./chapters/01-bottom-of-the-bowl') }],
});
