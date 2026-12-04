import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.names-objects-and-binding',
  title: "Names, objects and assignment",
  assumes: 'Python 3',
  chapters: [{ slug: 'names-and-objects', title: "Names, objects and assignment", load: () => import('./chapters/01-names-and-objects') }],
});
