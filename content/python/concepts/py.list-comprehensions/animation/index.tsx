import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.list-comprehensions',
  title: "List comprehensions",
  assumes: 'Python 3',
  chapters: [{ slug: 'loop-in-one-line', title: "A loop in one line", load: () => import('./chapters/01-loop-in-one-line') }],
});
