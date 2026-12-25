import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.try-else-finally',
  title: 'else and finally',
  assumes: 'Python 3',
  chapters: [{ slug: 'every-path-ends-in-finally', title: 'Every path ends in finally', load: () => import('./chapters/01-every-path-ends-in-finally') }],
});
