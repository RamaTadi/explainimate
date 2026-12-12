import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.bellman-ford',
  title: 'Bellman-Ford and negative edges',
  assumes: "Python 3; Dijkstra's algorithm and edge relaxation",
  chapters: [{ slug: 'relax-every-edge', title: 'Relax every edge, V - 1 times', load: () => import('./chapters/01-relax-every-edge') }],
});
