import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.kmeans-limits',
  title: 'k-means limitations and initialization',
  assumes: 'how k-means assigns points and moves centroids',
  chapters: [{ slug: 'straight-borders', title: 'Straight borders, lucky starts', load: () => import('./chapters/01-straight-borders') }],
});
