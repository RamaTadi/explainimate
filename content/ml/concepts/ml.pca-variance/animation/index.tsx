import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.pca-variance',
  title: 'Explained variance and choosing components',
  assumes: 'PCA: components ordered by the variance they capture',
  chapters: [{ slug: 'read-the-scree', title: 'Read the scree plot', load: () => import('./chapters/01-read-the-scree') }],
});
