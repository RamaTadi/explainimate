import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.testing-basics',
  title: 'Testing with unittest and pytest',
  assumes: 'Python 3 with pytest installed',
  chapters: [{ slug: 'green-or-red', title: 'Green or red', load: () => import('./chapters/01-green-or-red') }],
});
