import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.strongly-connected-components',
  title: 'Strongly connected components',
  assumes: 'Python 3; depth-first search on directed graphs',
  chapters: [{ slug: 'kosaraju', title: 'Two passes of DFS', load: () => import('./chapters/01-kosaraju') }],
});
