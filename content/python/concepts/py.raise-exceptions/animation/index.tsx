import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.raise-exceptions',
  title: 'raise and exception chaining',
  assumes: 'Python 3',
  chapters: [{ slug: 'throw-and-link', title: 'Throw an error, link its cause', load: () => import('./chapters/01-throw-and-link') }],
});
