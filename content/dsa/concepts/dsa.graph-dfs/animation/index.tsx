import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.graph-dfs',
  title: 'DFS: go deep, then backtrack',
  assumes: 'Python 3; adjacency lists and recursion',
  chapters: [{ slug: 'deep-then-back', title: 'Deep, then back', load: () => import('./chapters/01-deep-then-back') }],
});
