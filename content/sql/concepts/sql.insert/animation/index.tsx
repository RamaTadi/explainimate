import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.insert',
  title: 'INSERT (single, multi-row, INSERT ... SELECT)',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'adding-rows', title: 'Adding rows to a table', load: () => import('./chapters/01-adding-rows') }],
});
