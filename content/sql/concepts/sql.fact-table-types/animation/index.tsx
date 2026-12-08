import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.fact-table-types',
  title: 'Transaction, periodic snapshot and accumulating fact tables',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'three-fact-tables', title: 'Three fact tables for one shop', load: () => import('./chapters/01-three-fact-tables') }],
});
