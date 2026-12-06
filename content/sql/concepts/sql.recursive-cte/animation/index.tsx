import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.recursive-cte',
  title: 'Recursive CTEs (hierarchies)',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'one-level-per-round', title: 'One level per round', load: () => import('./chapters/01-one-level-per-round') }],
});
