import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.dijkstra',
  title: "Shortest paths in a weighted graph (Dijkstra)",
  assumes: 'Python 3',
  chapters: [{ slug: 'first-pop-wins', title: "Shortest paths in a weighted graph (Dijkstra)", load: () => import('./chapters/01-first-pop-wins') }],
});
