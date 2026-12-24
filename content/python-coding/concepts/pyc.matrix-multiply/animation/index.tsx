import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.matrix-multiply',
  title: "Multiply two matrices without a library",
  assumes: 'Python 3',
  chapters: [{ slug: 'walkthrough', title: "Multiply two matrices without a library", load: () => import('./chapters/01-walkthrough') }],
});
