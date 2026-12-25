import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.r-squared',
  title: 'R-squared',
  assumes: 'school arithmetic; Python 3 with scikit-learn for the code',
  chapters: [{ slug: 'versus-the-mean', title: 'Versus always guessing the mean', load: () => import('./chapters/01-versus-the-mean') }],
});
