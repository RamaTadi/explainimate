import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.decorators-and-closures',
  title: "Decorators",
  assumes: 'Python 3',
  chapters: [{ slug: 'wrap-a-function', title: "How a decorator wraps a function", load: () => import('./chapters/01-wrap-a-function') }],
});
