import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.classes',
  title: 'Classes and objects',
  assumes: 'Python 3',
  chapters: [{ slug: 'one-blueprint-many-objects', title: 'One blueprint, many objects', load: () => import('./chapters/01-one-blueprint-many-objects') }],
});
