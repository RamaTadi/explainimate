import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.ridge-lasso-elasticnet',
  title: 'Ridge, Lasso and Elastic Net in practice',
  assumes: 'L1 and L2 regularization and cross-validation as an idea; Python 3 with scikit-learn for the code',
  chapters: [{ slug: 'coefficient-paths', title: 'Coefficient paths', load: () => import('./chapters/01-coefficient-paths') }],
});
