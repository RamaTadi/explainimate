import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.logging-basics',
  title: 'logging vs print',
  assumes: 'Python 3',
  chapters: [{ slug: 'levels-through-a-filter', title: 'Levels through a filter', load: () => import('./chapters/01-levels-through-a-filter') }],
});
