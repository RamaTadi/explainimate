import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.linear-regression',
  title: 'Linear regression and least squares',
  assumes: 'high-school algebra (a straight line); Python 3 with scikit-learn for the code',
  chapters: [{ slug: 'fit-a-line', title: 'Fitting a line, reading its numbers', load: () => import('./chapters/01-fit-a-line') }],
});
