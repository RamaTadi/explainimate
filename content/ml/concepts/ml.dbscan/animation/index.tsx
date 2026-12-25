import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.dbscan',
  title: 'DBSCAN',
  assumes: 'k-means clustering; straight-line distance between points',
  chapters: [{ slug: 'follow-the-crowd', title: 'Follow the crowd', load: () => import('./chapters/01-follow-the-crowd') }],
});
