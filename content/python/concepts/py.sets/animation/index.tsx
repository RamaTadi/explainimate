import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.sets',
  title: 'Sets and set operations',
  assumes: 'Python 3',
  chapters: [{ slug: 'unique-and-overlap', title: 'Unique items and overlapping circles', load: () => import('./chapters/01-unique-and-overlap') }],
});
