import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.multi-source-bfs',
  title: 'Multi-source BFS',
  assumes: 'Python 3; graph BFS and grids as graphs',
  chapters: [{ slug: 'all-waves-at-once', title: 'All waves at once', load: () => import('./chapters/01-all-waves-at-once') }],
});
