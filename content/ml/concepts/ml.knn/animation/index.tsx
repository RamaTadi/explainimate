import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.knn',
  title: 'k-nearest neighbours',
  assumes: 'what classification is; distance on a 2D plot',
  chapters: [{ slug: 'ask-the-neighbours', title: 'Ask the neighbours', load: () => import('./chapters/01-ask-the-neighbours') }],
});
