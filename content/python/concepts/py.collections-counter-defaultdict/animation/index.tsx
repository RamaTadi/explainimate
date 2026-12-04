import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.collections-counter-defaultdict',
  title: 'Counter and defaultdict',
  assumes: 'Python 3',
  chapters: [{ slug: 'tally-and-group', title: 'Tally and group', load: () => import('./chapters/01-tally-and-group') }],
});
