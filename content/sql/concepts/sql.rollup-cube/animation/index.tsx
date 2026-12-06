import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.rollup-cube',
  title: 'ROLLUP, CUBE and GROUPING SETS',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'subtotals-in-one-query', title: 'Subtotals and totals in one query', load: () => import('./chapters/01-subtotals-in-one-query') }],
});
