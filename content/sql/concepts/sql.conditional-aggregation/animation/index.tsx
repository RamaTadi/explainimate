import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.conditional-aggregation',
  title: 'Conditional aggregation: SUM(CASE ...) and pivoting',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'rows-to-columns', title: 'Turning row values into columns', load: () => import('./chapters/01-rows-to-columns') }],
});
