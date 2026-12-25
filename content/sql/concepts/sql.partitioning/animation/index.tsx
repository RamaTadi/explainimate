import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.partitioning',
  title: 'Table partitioning',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'split-by-date', title: 'One table, split into date ranges', load: () => import('./chapters/01-split-by-date') }],
});
