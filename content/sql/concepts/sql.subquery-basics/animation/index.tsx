import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.subquery-basics',
  title: 'Subqueries (scalar, list, table)',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'query-inside-a-query', title: 'A query inside a query', load: () => import('./chapters/01-query-inside-a-query') }],
});
