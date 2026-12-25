import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.matrix-spiral',
  title: "Read a matrix in spiral order",
  assumes: 'Python 3',
  chapters: [{ slug: 'peel-the-edges', title: "Read a matrix in spiral order", load: () => import('./chapters/01-peel-the-edges') }],
});
