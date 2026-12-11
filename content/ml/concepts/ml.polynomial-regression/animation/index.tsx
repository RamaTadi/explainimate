import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.polynomial-regression',
  title: 'Polynomial features and nonlinearity',
  assumes: 'linear regression, least squares and overfitting; Python 3 with NumPy and scikit-learn for the code',
  chapters: [{ slug: 'bend-the-line', title: 'Bend the line with new columns', load: () => import('./chapters/01-bend-the-line') }],
});
