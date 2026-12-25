import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.numbers',
  title: "int, float and complex",
  assumes: 'Python 3',
  chapters: [{ slug: 'number-types', title: "Three kinds of number", load: () => import('./chapters/01-number-types') }],
});
