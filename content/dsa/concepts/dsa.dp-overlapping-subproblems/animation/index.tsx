import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.dp-overlapping-subproblems',
  title: 'Overlapping subproblems and optimal substructure',
  assumes: 'Python 3; recursion trees',
  chapters: [{ slug: 'same-subproblem-again', title: 'The same subproblem, again and again', load: () => import('./chapters/01-same-subproblem-again') }],
});
