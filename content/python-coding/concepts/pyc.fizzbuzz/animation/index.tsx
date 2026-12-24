import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.fizzbuzz',
  title: "FizzBuzz",
  assumes: 'Python 3',
  chapters: [{ slug: 'two-separate-checks', title: "FizzBuzz", load: () => import('./chapters/01-two-separate-checks') }],
});
