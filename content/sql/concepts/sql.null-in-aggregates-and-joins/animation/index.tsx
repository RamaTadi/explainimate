import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.null-in-aggregates-and-joins',
  title: 'NULL in aggregates, sorting, DISTINCT and NOT IN',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'skip-bucket-or-unknown', title: 'Skipped, bucketed or UNKNOWN', load: () => import('./chapters/01-skip-bucket-or-unknown') }],
});
