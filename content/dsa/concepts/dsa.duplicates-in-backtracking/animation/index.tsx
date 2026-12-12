import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.duplicates-in-backtracking',
  title: 'Handling duplicates (sort and skip)',
  assumes: 'Python 3; generating subsets with backtracking',
  chapters: [{ slug: 'sort-and-skip', title: 'Sort, then skip equal siblings', load: () => import('./chapters/01-sort-and-skip') }],
});
