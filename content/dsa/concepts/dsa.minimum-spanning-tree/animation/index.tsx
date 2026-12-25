import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.minimum-spanning-tree',
  title: 'Minimum spanning tree and Kruskal',
  assumes: 'Python 3; union-find; weighted undirected graphs',
  chapters: [{ slug: 'kruskal', title: 'Cheapest edges first', load: () => import('./chapters/01-kruskal') }],
});
