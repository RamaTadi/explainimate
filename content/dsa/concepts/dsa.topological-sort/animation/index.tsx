import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.topological-sort',
  title: "Topological sort (Kahn's algorithm and DFS)",
  assumes: 'Python 3; directed graphs as adjacency lists and a queue (collections.deque)',
  chapters: [{ slug: 'no-prerequisites-left', title: 'No prerequisites left', load: () => import('./chapters/01-no-prerequisites-left') }],
});
