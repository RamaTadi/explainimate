import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.pca',
  title: 'PCA and explained variance',
  assumes: 'mean and variance; data points as vectors on a 2D plot',
  chapters: [{ slug: 'widest-spread', title: 'Find the widest spread', load: () => import('./chapters/01-widest-spread') }],
});
