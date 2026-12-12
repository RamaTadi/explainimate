import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.dijkstra',
  title: "Dijkstra's shortest path",
  assumes: 'Python 3; weighted graphs as adjacency lists and heapq as a min-heap',
  chapters: [{ slug: 'settle-the-nearest', title: 'Settle the nearest, relax its edges', load: () => import('./chapters/01-settle-the-nearest') }],
});
