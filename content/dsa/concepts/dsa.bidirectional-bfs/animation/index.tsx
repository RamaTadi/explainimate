import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.bidirectional-bfs',
  title: 'Bidirectional BFS',
  assumes: 'Python 3; breadth-first search on an unweighted graph',
  chapters: [{ slug: 'meet-in-the-middle', title: 'Two waves meet in the middle', load: () => import('./chapters/01-meet-in-the-middle') }],
});
