import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.matrix-rotate-90',
  title: "Rotate a matrix by 90 degrees",
  assumes: 'Python 3',
  chapters: [{ slug: 'flip-then-reverse', title: "Rotate a matrix by 90 degrees", load: () => import('./chapters/01-flip-then-reverse') }],
});
