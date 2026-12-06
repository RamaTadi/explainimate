import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.group-by',
  title: 'GROUP BY: one result row per group',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'buckets', title: 'Rows into buckets, buckets into rows', load: () => import('./chapters/01-buckets') }],
});
