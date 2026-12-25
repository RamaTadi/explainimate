import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.linear-regression-assumptions',
  title: 'Linear regression assumptions and multicollinearity',
  assumes: 'linear regression and mean squared error',
  chapters: [{ slug: 'read-the-residuals', title: 'Read the residuals', load: () => import('./chapters/01-read-the-residuals') }],
});
