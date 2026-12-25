import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.kmeans',
  title: 'k-means clustering',
  assumes: 'unlabelled data as points on a 2D plot; straight-line distance',
  chapters: [{ slug: 'assign-and-move', title: 'Assign and move', load: () => import('./chapters/01-assign-and-move') }],
});
