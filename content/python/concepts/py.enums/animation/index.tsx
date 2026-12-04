import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.enums',
  title: 'Enum',
  assumes: 'Python 3',
  chapters: [{ slug: 'named-constants', title: 'Named constants', load: () => import('./chapters/01-named-constants') }],
});
