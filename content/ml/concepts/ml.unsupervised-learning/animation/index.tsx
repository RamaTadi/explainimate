import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.unsupervised-learning',
  title: 'Unsupervised learning',
  assumes: 'Python 3 with scikit-learn for the code',
  chapters: [{ slug: 'groups-without-answers', title: 'Groups without answers', load: () => import('./chapters/01-groups-without-answers') }],
});
