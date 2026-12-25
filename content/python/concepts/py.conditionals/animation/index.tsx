import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.conditionals',
  title: "if / elif / else",
  assumes: 'Python 3',
  chapters: [{ slug: 'first-true-branch', title: "The first true branch wins", load: () => import('./chapters/01-first-true-branch') }],
});
