import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.floyd-warshall',
  title: 'Floyd-Warshall: all-pairs shortest paths',
  assumes: 'Python 3; weighted directed graphs and edge relaxation',
  chapters: [{ slug: 'one-more-stop', title: 'Allow one more stop', load: () => import('./chapters/01-one-more-stop') }],
});
