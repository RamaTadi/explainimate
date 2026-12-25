import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.null-handling-functions',
  title: 'IS NULL, COALESCE, NULLIF, IFNULL',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'first-non-null-wins', title: 'Test, replace and create NULLs', load: () => import('./chapters/01-first-non-null-wins') }],
});
