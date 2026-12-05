import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.time-complexity-builtins',
  title: 'Time complexity of list, dict and set operations',
  assumes: 'Python 3',
  chapters: [{ slug: 'count-the-steps', title: 'Count the steps', load: () => import('./chapters/01-count-the-steps') }],
});
