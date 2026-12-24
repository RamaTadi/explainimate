import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.grid-shortest-path-bfs',
  title: "Find the shortest path through a grid with walls",
  assumes: 'Python 3',
  chapters: [{ slug: 'spread-one-step-at-a-time', title: "Find the shortest path through a grid with walls", load: () => import('./chapters/01-spread-one-step-at-a-time') }],
});
