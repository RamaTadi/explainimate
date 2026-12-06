import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.lateral-join',
  title: 'LATERAL joins (per-row subqueries)',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'a-subquery-per-row', title: 'A small query for every row', load: () => import('./chapters/01-a-subquery-per-row') }],
});
