import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.shallow-vs-deep-copy',
  title: "Shallow vs deep copy",
  assumes: 'Python 3',
  chapters: [{ slug: 'shallow-and-deep', title: "Shallow vs deep copy", load: () => import('./chapters/01-shallow-and-deep') }],
});
