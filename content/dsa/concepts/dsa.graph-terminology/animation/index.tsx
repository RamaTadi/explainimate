import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.graph-terminology',
  title: 'Graph terms: vertex, edge, directed, weighted',
  assumes: 'Python 3; trees (root, edge, cycle)',
  chapters: [{ slug: 'vertices-and-edges', title: 'Vertices and edges', load: () => import('./chapters/01-vertices-and-edges') }],
});
