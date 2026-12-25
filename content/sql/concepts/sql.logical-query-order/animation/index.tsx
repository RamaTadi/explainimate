import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.logical-query-order',
  title: 'Logical order: FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'written-vs-run-order', title: 'Written order vs run order', load: () => import('./chapters/01-written-vs-run-order') }],
});
