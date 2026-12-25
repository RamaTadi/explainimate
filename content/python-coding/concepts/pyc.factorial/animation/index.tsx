import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.factorial',
  title: "Factorial with a loop and with recursion",
  assumes: 'Python 3',
  chapters: [{ slug: 'loop-and-recursion', title: "Factorial with a loop and with recursion", load: () => import('./chapters/01-loop-and-recursion') }],
});
