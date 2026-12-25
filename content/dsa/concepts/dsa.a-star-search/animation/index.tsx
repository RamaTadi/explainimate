import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.a-star-search',
  title: 'A* search',
  assumes: "Python 3; Dijkstra's algorithm with heapq",
  chapters: [{ slug: 'pulled-toward-the-goal', title: 'Pulled toward the goal', load: () => import('./chapters/01-pulled-toward-the-goal') }],
});
