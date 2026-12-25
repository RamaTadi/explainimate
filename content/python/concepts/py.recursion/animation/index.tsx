import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.recursion',
  title: 'Recursion',
  assumes: 'Python 3',
  chapters: [{ slug: 'down-to-the-base-case', title: 'Down to the base case and back', load: () => import('./chapters/01-down-to-the-base-case') }],
});
