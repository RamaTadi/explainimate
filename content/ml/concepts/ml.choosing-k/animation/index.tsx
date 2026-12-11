import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.choosing-k',
  title: 'Choosing k and k-means limits',
  assumes: 'how k-means assigns points and moves centroids',
  chapters: [{ slug: 'find-the-elbow', title: 'Find the elbow', load: () => import('./chapters/01-find-the-elbow') }],
});
