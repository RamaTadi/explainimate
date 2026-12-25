import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.nested-loops',
  title: "Nested loops and loop patterns",
  assumes: 'Python 3',
  chapters: [{ slug: 'rows-and-columns', title: "Rows and columns", load: () => import('./chapters/01-rows-and-columns') }],
});
