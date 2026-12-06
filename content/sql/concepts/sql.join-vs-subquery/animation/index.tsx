import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.join-vs-subquery',
  title: 'JOIN vs subquery for the same question',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'pairs-or-a-filter', title: 'Pairs, or a filter', load: () => import('./chapters/01-pairs-or-a-filter') }],
});
