import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.regex-basics',
  title: "Regular expressions with re",
  assumes: 'Python 3',
  chapters: [{ slug: 'where-each-one-looks', title: "Where each one looks", load: () => import('./chapters/01-where-each-one-looks') }],
});
