import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.primary-key',
  title: 'Primary key',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'one-row-one-id', title: 'One id, exactly one row', load: () => import('./chapters/01-one-row-one-id') }],
});
