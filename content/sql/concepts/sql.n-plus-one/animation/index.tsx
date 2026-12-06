import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.n-plus-one',
  title: 'The N+1 query problem',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'flood-of-round-trips', title: 'A flood of round trips', load: () => import('./chapters/01-flood-of-round-trips') }],
});
