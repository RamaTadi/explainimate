import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.shortest-path-chooser',
  title: 'Which shortest-path algorithm when',
  assumes: "BFS, Dijkstra's algorithm and Bellman-Ford",
  chapters: [{ slug: 'three-questions', title: 'Three questions pick the algorithm', load: () => import('./chapters/01-three-questions') }],
});
