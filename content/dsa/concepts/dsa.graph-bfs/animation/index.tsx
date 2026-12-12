import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.graph-bfs',
  title: 'BFS: level by level, shortest path (unweighted)',
  assumes: 'Python 3; adjacency lists, queues (collections.deque) and tree BFS',
  chapters: [{ slug: 'rings-from-the-start', title: 'Rings from the start', load: () => import('./chapters/01-rings-from-the-start') }],
});
