import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.explain-analyze',
  title: 'Reading EXPLAIN / EXPLAIN ANALYZE',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'find-the-slow-node', title: 'Find the slow node', load: () => import('./chapters/01-find-the-slow-node') }],
});
