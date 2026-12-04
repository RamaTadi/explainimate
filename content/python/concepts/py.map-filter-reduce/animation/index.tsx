import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.map-filter-reduce',
  title: 'map, filter and reduce',
  assumes: 'Python 3',
  chapters: [{ slug: 'the-conveyor-belt', title: 'The conveyor belt', load: () => import('./chapters/01-the-conveyor-belt') }],
});
