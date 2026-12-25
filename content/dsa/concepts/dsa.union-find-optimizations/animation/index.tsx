import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.union-find-optimizations',
  title: 'Path compression and union by rank',
  assumes: 'Python 3; union-find with parent pointers',
  chapters: [{ slug: 'flat-trees', title: 'Keeping the trees flat', load: () => import('./chapters/01-flat-trees') }],
});
