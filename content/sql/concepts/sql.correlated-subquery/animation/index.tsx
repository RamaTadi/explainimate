import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.correlated-subquery',
  title: 'Correlated vs uncorrelated subqueries',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'once-or-per-row', title: 'Once, or once per row', load: () => import('./chapters/01-once-or-per-row') }],
});
