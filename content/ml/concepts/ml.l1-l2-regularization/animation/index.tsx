import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.l1-l2-regularization',
  title: 'L1 vs L2 regularization (Ridge, Lasso, Elastic Net)',
  assumes: 'regularization as a penalty on weight size, and linear regression',
  chapters: [{ slug: 'diamond-and-circle', title: 'The diamond and the circle', load: () => import('./chapters/01-diamond-and-circle') }],
});
