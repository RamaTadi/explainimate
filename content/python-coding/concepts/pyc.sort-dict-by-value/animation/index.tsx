import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.sort-dict-by-value',
  title: "Sort a dictionary by its values",
  assumes: 'Python 3',
  chapters: [{ slug: 'pairs-sort-rebuild', title: "Sort a dictionary by its values", load: () => import('./chapters/01-pairs-sort-rebuild') }],
});
