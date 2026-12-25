import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.list-methods',
  title: "List methods: append, extend, insert, remove, pop",
  assumes: 'Python 3',
  chapters: [{ slug: 'one-list-many-methods', title: "One list, five methods", load: () => import('./chapters/01-one-list-many-methods') }],
});
