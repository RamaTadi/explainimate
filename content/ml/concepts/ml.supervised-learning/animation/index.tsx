import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.supervised-learning',
  title: 'Supervised learning',
  assumes: 'Python 3 with scikit-learn for the code',
  chapters: [{ slug: 'learning-from-answers', title: 'Learning from answers', load: () => import('./chapters/01-learning-from-answers') }],
});
