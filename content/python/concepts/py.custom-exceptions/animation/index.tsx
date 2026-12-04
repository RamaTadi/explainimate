import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.custom-exceptions',
  title: 'Writing custom exceptions',
  assumes: 'Python 3',
  chapters: [{ slug: 'your-own-error-class', title: 'Your own error class', load: () => import('./chapters/01-your-own-error-class') }],
});
