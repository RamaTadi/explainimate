import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.pagination',
  title: 'Pagination: OFFSET vs keyset',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'skip-or-seek', title: 'Skip rows or seek past the last key', load: () => import('./chapters/01-skip-or-seek') }],
});
