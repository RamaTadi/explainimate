import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.prime-check',
  title: "Check whether a number is prime",
  assumes: 'Python 3',
  chapters: [{ slug: 'stop-at-the-square-root', title: "Look for a divisor, stop at the square root", load: () => import('./chapters/01-stop-at-the-square-root') }],
});
