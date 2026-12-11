import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.hierarchical-clustering',
  title: 'Hierarchical clustering',
  assumes: 'k-means clustering; straight-line distance between points',
  chapters: [{ slug: 'merge-and-cut', title: 'Merge, then cut', load: () => import('./chapters/01-merge-and-cut') }],
});
