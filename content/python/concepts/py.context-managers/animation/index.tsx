import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.context-managers',
  title: "The with statement",
  assumes: 'Python 3',
  chapters: [{ slug: 'with-statement', title: "The with statement", load: () => import('./chapters/01-with-statement') }],
});
