import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.subsets-and-combinations',
  title: 'Generating subsets and combinations',
  assumes: 'Python 3; backtracking',
  chapters: [{ slug: 'in-or-out', title: 'In or out, for every item', load: () => import('./chapters/01-in-or-out') }],
});
