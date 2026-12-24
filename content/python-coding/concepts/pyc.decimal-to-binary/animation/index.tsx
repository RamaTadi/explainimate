import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.decimal-to-binary',
  title: "Convert a decimal number to binary",
  assumes: 'Python 3',
  chapters: [{ slug: 'divide-by-two', title: "Halve the number and collect the remainders", load: () => import('./chapters/01-divide-by-two') }],
});
