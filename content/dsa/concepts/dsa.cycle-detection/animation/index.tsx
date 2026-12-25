import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.cycle-detection',
  title: 'Cycle detection (undirected and directed)',
  assumes: 'Python 3; depth-first search on an adjacency list',
  chapters: [{ slug: 'back-to-the-path', title: 'An edge back to the path', load: () => import('./chapters/01-back-to-the-path') }],
});
