import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.lambda',
  title: 'lambda functions',
  assumes: 'Python 3',
  chapters: [{ slug: 'a-function-in-one-line', title: 'A function in one line', load: () => import('./chapters/01-a-function-in-one-line') }],
});
