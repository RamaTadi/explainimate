import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.cte',
  title: 'CTEs: WITH clauses',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'a-named-result', title: 'A named result, used twice', load: () => import('./chapters/01-a-named-result') }],
});
