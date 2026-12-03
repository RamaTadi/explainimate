import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.variables',
  title: "Variables and assignment",
  assumes: 'Python 3',
  chapters: [{ slug: 'names-and-values', title: "Names refer to values", load: () => import('./chapters/01-names-and-values') }],
});
