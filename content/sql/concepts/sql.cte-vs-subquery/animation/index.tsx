import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.cte-vs-subquery',
  title: 'CTE vs subquery vs temp table vs view',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'one-query-four-ways', title: 'One query written four ways', load: () => import('./chapters/01-one-query-four-ways') }],
});
