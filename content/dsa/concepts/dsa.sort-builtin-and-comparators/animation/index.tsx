import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.sort-builtin-and-comparators',
  title: 'Built-in sort and custom comparators',
  assumes: 'Python 3 lists, tuples and lambda',
  chapters: [{ slug: 'sort-by-two-keys', title: 'Sort by two keys', load: () => import('./chapters/01-sort-by-two-keys') }],
});
