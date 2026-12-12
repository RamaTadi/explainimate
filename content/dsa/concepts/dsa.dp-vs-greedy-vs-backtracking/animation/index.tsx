import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.dp-vs-greedy-vs-backtracking',
  title: 'Choosing between DP, greedy and backtracking',
  assumes: 'Python 3; greedy algorithms, backtracking and 1D DP',
  chapters: [{ slug: 'one-problem-three-ways', title: 'One problem, three ways', load: () => import('./chapters/01-one-problem-three-ways') }],
});
