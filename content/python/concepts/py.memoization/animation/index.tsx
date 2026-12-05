import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.memoization',
  title: 'Caching results: memoization and lru_cache',
  assumes: 'Python 3',
  chapters: [{ slug: 'prune-the-call-tree', title: 'Prune the call tree', load: () => import('./chapters/01-prune-the-call-tree') }],
});
