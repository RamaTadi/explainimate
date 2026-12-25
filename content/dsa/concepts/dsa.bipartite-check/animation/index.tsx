import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.bipartite-check',
  title: 'Bipartite check by two-colouring',
  assumes: 'Python 3; breadth-first search with collections.deque',
  chapters: [{ slug: 'two-colours', title: 'Two colours, every edge across', load: () => import('./chapters/01-two-colours') }],
});
