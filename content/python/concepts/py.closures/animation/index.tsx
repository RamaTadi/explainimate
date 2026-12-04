import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.closures',
  title: "Closures",
  assumes: 'Python 3',
  chapters: [{ slug: 'remembered-variable', title: "A function that remembers", load: () => import('./chapters/01-remembered-variable') }],
});
